import { t } from "./i18n";
import { Buffer } from "buffer";
import { PasskeyKit, PasskeySigner, PasskeyClient, deriveContractAddress, extractPublicKeyFromAttestation, type CreateWalletResult } from "passkey-kit";
import { LocalStorageAdapter } from "passkey-kit/storage";
import { startAuthentication, startRegistration, type RegistrationResponseJSON } from "@simplewebauthn/browser";
import { NETWORK_PASSPHRASE, TESTNET_RPC, WALLET_WASM_HASH } from "./config";
import { submitRelayer } from "./submit";

export const pkStorage = new LocalStorageAdapter();
const CEREMONY_TIMEOUT_MS = 180_000;
const APP_NAME = t("OFELTA — mi bodega");

export function interrupted(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  return ["NotAllowedError", "AbortError", "TimeoutError"].includes(error.name)
    || (error.cause !== error && interrupted(error.cause));
}

function kitOptions(afterApproval?: () => void, onCancel?: () => void): ConstructorParameters<typeof PasskeyKit>[0] {
  return {
    rpcUrl: TESTNET_RPC,
    networkPassphrase: NETWORK_PASSPHRASE,
    walletWasmHash: WALLET_WASM_HASH,
    storage: pkStorage,
    WebAuthn: {
      startRegistration: ({ optionsJSON }) =>
        startRegistration({ optionsJSON: { ...optionsJSON, timeout: CEREMONY_TIMEOUT_MS } }),
      async startAuthentication({ optionsJSON }) {
        // PasskeySigner convierte el error en texto. Notificamos antes de que pierda la causa.
        const response = await startAuthentication({ optionsJSON: { ...optionsJSON, timeout: CEREMONY_TIMEOUT_MS } })
          .catch((error: unknown) => {
            if (interrupted(error)) onCancel?.();
            throw error;
          });
        afterApproval?.();
        return response;
      },
    },
  };
}

export const pkAccount = new PasskeyKit(kitOptions());

// Solo datos públicos de creación. Nunca persistimos la firma de acceso ni el
// sobre de despliegue. Una inscripción pendiente NO equivale a una sesión.
const PENDING = "ofelta_pending_passkey_v1";
interface Draft {
  name: string;
  rawResponse: RegistrationResponseJSON;
  sent?: { hash: string; contractId: string };
}

function loadDraft(): Draft | null {
  try {
    const data = JSON.parse(localStorage.getItem(PENDING) || "null");
    return data?.name && data.rawResponse?.id && data.rawResponse.response?.attestationObject ? data : null;
  } catch { return null; }
}

let draft = loadDraft();
function saveDraft(value: Draft | null) {
  if (value) localStorage.setItem(PENDING, JSON.stringify(value));
  else localStorage.removeItem(PENDING);
  draft = value;
}

export function pendingRegistration() {
  return draft ? { name: draft.name, sent: !!draft.sent } : null;
}

export function discardRegistration() {
  saveDraft(null);
}

export async function createBodegaKey(name: string) {
  if (draft) throw new Error(t("Hay un registro pendiente"));
  const { rawResponse } = await pkAccount.createKey(APP_NAME, name);
  saveDraft({ name, rawResponse });
}

// createWallet de passkey-kit 0.20 llama a su método público createKey.
// Reutilizamos solo el resultado del paso 1; la prueba de posesión del paso 2,
// la comprobación del firmante y la verificación del contrato siguen en el kit.
class EnrollmentKit extends PasskeyKit {
  constructor(private readonly registration: RegistrationResponseJSON, afterApproval: () => void, onCancel: () => void) {
    super(kitOptions(afterApproval, onCancel));
  }

  override async createKey() {
    const rawResponse = this.registration;
    return {
      rawResponse,
      keyId: rawResponse.id,
      keyIdBuffer: Buffer.from(rawResponse.id.replace(/-/g, "+").replace(/_/g, "/"), "base64"),
      publicKey: await extractPublicKeyFromAttestation(rawResponse.response),
    };
  }
}
export interface PasskeyIdentity {
  keyId: string;
  walletId: string;
}

/**
 * Deja el kit "conectado" sin ceremonia WebAuthn extra.
 *
 * `connectWallet` del kit exige una aserción fresca (otro prompt de QR/huella)
 * solo para fijar `wallet`/`keyId` en su estado interno. Tras el registro esa
 * posesión YA quedó probada dos veces (creación + prueba de origen firmada) y
 * `confirmWalletCreation` verificó el nacimiento on-chain, así que repetir la
 * ceremonia es redundante y convierte la creación en 3 prompts de celular
 * seguidos sin explicación. Al recargar, conectar tampoco debe disparar un
 * prompt sin acción del usuario: la posesión real se exige al firmar cada
 * commit (auth entry verificada on-chain).
 */
function attachWalletState(keyIdBase64: string, contractId: string): void {
  pkAccount.wallet = new PasskeyClient({
    contractId,
    rpcUrl: TESTNET_RPC,
    networkPassphrase: NETWORK_PASSPHRASE,
  });
  pkAccount.keyId = keyIdBase64;
}

export async function finishRegistration(afterApproval: () => void, onCancel: () => void): Promise<PasskeyIdentity> {
  const pending = draft;
  if (!pending) throw new Error(t("No hay registro pendiente"));
  const kit = new EnrollmentKit(pending.rawResponse, afterApproval, onCancel);
  let created: CreateWalletResult;
  let hash: string;
  if (pending.sent) {
    // Ya se envió: comprobar el mismo envío, nunca volver a desplegarlo.
    const key = await kit.createKey();
    if (deriveContractAddress(key.keyIdBuffer, kit.deployerPublicKey, NETWORK_PASSPHRASE) !== pending.sent.contractId) {
      throw new Error(t("El envío no corresponde a esta llave"));
    }
    hash = pending.sent.hash;
    created = {
      rawResponse: key.rawResponse, publicKey: key.publicKey, keyId: key.keyIdBuffer,
      keyIdBase64: key.keyId, contractId: pending.sent.contractId, signedTx: "",
    };
  } else {
    created = await kit.createWallet(APP_NAME, pending.name);
    const deploy = await submitRelayer(created.signedTx);
    if (!deploy.success || !deploy.hash) throw new Error(t("Activación pendiente"));
    hash = deploy.hash;
    saveDraft({ ...pending, sent: { hash, contractId: created.contractId } });
  }
  const birth = await kit.confirmWalletCreation(created, hash);
  if (birth.contractId !== created.contractId) throw new Error(t("Cuenta no verificada"));
  saveDraft(null);
  // Al retomar un envío previo pedimos una prueba fresca antes de entrar.
  if (pending.sent) return loginWithPasskey(afterApproval);
  attachWalletState(created.keyIdBase64, created.contractId);
  return { keyId: created.keyIdBase64, walletId: created.contractId };
}
/**
 * Restaura la sesión desde el registro guardado, SIN ceremonia WebAuthn:
 * recargar la página no debe lanzar un prompt de QR/huella. La posesión de la
 * llave se exige en el momento de firmar (commit), que es cuando el usuario
 * espera el prompt. Solo cuentan registros ya confirmados (con contractId).
 */
/** Último registro de wallet ya confirmado (con contractId), si existe. */
async function latestConfirmedRecord(): Promise<any | null> {
  const known: any[] = await pkStorage.getAll().catch(() => []);
  const confirmed = known.filter(
    (r) => typeof r?.contractId === "string" && r.contractId,
  );
  if (!confirmed.length) return null;
  return [...confirmed].sort(
    (a, b) => (b.lastUsedAt ?? b.createdAt ?? 0) - (a.lastUsedAt ?? a.createdAt ?? 0),
  )[0];
}

/** Identidad guardada (sin ceremonia): sirve para saber si ofrecer “Iniciar sesión”. */
export async function getStoredPasskeyIdentity(): Promise<PasskeyIdentity | null> {
  const latest = await latestConfirmedRecord();
  return latest ? { keyId: latest.keyId, walletId: latest.contractId } : null;
}

export async function reconnectStoredPasskey(): Promise<PasskeyIdentity | null> {
  const latest = await latestConfirmedRecord();
  if (!latest) return null;
  attachWalletState(latest.keyId, latest.contractId);
  return { keyId: latest.keyId, walletId: latest.contractId };
}

/**
 * Login con passkey ya registrada: UNA ceremonia (`connectWallet` del kit:
 * aserción fresca + verificación de nacimiento/firma en la red). A diferencia
 * del alta, aquí no se crea llave ni se firma prueba de origen — es un solo
 * prompt de huella/celular.
 */
export async function loginWithPasskey(afterApproval?: () => void): Promise<PasskeyIdentity> {
  const stored = await getStoredPasskeyIdentity();
  if (!stored) {
    throw new Error(t("No hay una cuenta con huella guardada en este navegador."));
  }
  const conn = await new PasskeyKit(kitOptions(afterApproval)).connectWallet({ keyId: stored.keyId });
  attachWalletState(conn.keyIdBase64, conn.contractId);
  return { keyId: conn.keyIdBase64, walletId: conn.contractId };
}

/** Cierra la sesión en memoria (el registro guardado se conserva para reingresar). */
export function disconnectPasskey(): void {
  try {
    pkAccount.disconnect?.();
  } catch { /* el estado igual se limpia abajo */ }
  pkAccount.wallet = undefined;
  pkAccount.keyId = undefined;
}

/** Sign an assembled transaction with the bodeguero's passkey (biometric prompt). */
export async function signWithPasskey(at: any, keyId: string): Promise<any> {
  return pkAccount.sign(at, new PasskeySigner(keyId));
}
