import { t } from "./i18n";
import {
  Keypair,
  Operation,
  TransactionBuilder,
} from "@stellar/stellar-sdk";
import { AssembledTransaction } from "@stellar/stellar-sdk/contract";
import { Server as RpcServer } from "@stellar/stellar-sdk/rpc";
import { NETWORK_PASSPHRASE, RELAYER_PROXY_URL, TESTNET_RPC } from "./config";

export interface SubmitResult {
  success: boolean;
  hash?: string;
  error?: string;
}

// Adapted from the Passkey Kit demo submission routing: an invoke without
// source-account auth goes as { func, auth }; everything else (deploys,
// source-account auth) goes as a fee-bumped { xdr } envelope. The public SDF
// relayer-proxy worker holds the relayer key — no secret in the bundle.
//
// The public worker only accepts its own demo origin ("Origin is not
// allowed" from localhost/ours) and sends no CORS headers, so in dev the
// request goes through Vite's same-origin "/relayer" proxy (vite.config.ts).
// If the worker still rejects the origin, we fall back to rebuilding the
// same { func, auth } invoke with the local testnet demo account (friendbot
// funded) as signing source and submitting straight to the Soroban RPC —
// the same thing the relayer would do, with our own throwaway testnet
// payer. Production with real funds needs its own relayer worker (funded
// account + origin allowlist) deployed; do not rely on the demo payer there.

type Submittable = AssembledTransaction<any> | any;

function toBuiltTransaction(input: Submittable): any {
  if (typeof input === "string") {
    return TransactionBuilder.fromXDR(input, NETWORK_PASSPHRASE);
  }
  if (input instanceof AssembledTransaction) {
    if (!input.built) throw new Error(t("La transacción aún no está preparada"));
    return input.built;
  }
  return input;
}

function hasSourceAccountAuth(transaction: any): boolean {
  for (const op of transaction.operations) {
    if (op.type !== "invokeHostFunction") continue;
    for (const entry of (op as Operation.InvokeHostFunction).auth ?? []) {
      if (entry.credentials().switch().name === "sorobanCredentialsSourceAccount") {
        return true;
      }
    }
  }
  return false;
}

const rpc = new RpcServer(TESTNET_RPC);

// Misma cuenta demo local que usa lib/ofelta.ts para el modo demo. La clave
// vive solo en este navegador y controla una cuenta desechable de testnet;
// jamás usarla con fondos reales.
const DEMO_SECRET_KEY = "ofelta_demo_secret_v1";

function getDemoPayerKeypair(): Keypair {
  const saved = localStorage.getItem(DEMO_SECRET_KEY);
  if (saved) return Keypair.fromSecret(saved);
  const kp = Keypair.random();
  localStorage.setItem(DEMO_SECRET_KEY, kp.secret());
  return kp;
}

async function ensureDemoPayerFunded(kp: Keypair): Promise<any> {
  const pub = kp.publicKey();
  try {
    return await rpc.getAccount(pub);
  } catch {
    await fetch(`https://friendbot.stellar.org/?addr=${pub}`).catch(() => undefined);
    await new Promise((r) => setTimeout(r, 2000));
    return rpc.getAccount(pub);
  }
}

/**
 * Envío directo al RPC con la cuenta demo como fuente firmante, replicando
 * el modo { func, auth } del relayer oficial: se reconstruye el envelope con
 * la misma operación y entradas de autorización, la cuenta demo firma como
 * fuente (y paga la tarifa) y se prepara vía RPC para la huella Soroban.
 * Un fee-bump sobre el carrier tampoco sirve: la invocación interior sin
 * firma de fuente ni auth entries válidas cae con txBadAuth.
 */
async function submitViaDemoFeePayer(built: any): Promise<SubmitResult> {
  try {
    const payer = getDemoPayerKeypair();
    const sourceAccount = await ensureDemoPayerFunded(payer);
    const op = built.operations?.[0];
    let txToSend: any;
    if (op?.type === "invokeHostFunction") {
      const rebuilt = new TransactionBuilder(sourceAccount, {
        fee: "100000",
        networkPassphrase: NETWORK_PASSPHRASE,
      })
        .addOperation(
          Operation.invokeHostFunction({
            func: op.func,
            auth: op.auth ?? [],
          }),
        )
        .setTimeout(300)
        .build();
      txToSend = await rpc.prepareTransaction(rebuilt);
    } else {
      const fee = (BigInt(built.fee || "100000") + 100000n).toString();
      txToSend = TransactionBuilder.buildFeeBumpTransaction(
        payer.publicKey(),
        fee,
        built,
        NETWORK_PASSPHRASE,
      );
    }
    txToSend.sign(payer);
    const sent: any = await rpc.sendTransaction(txToSend);
    if (sent.status === "ERROR") {
      return {
        success: false,
        error: t("La red rechazó la transacción ({0})", sent.errorResult?.toXDR?.() ?? sent.status),
      };
    }
    const hash = sent.hash as string;
    for (let i = 0; i < 15; i++) {
      const res: any = await rpc.getTransaction(hash);
      if (res.status === "SUCCESS") return { success: true, hash };
      if (res.status === "FAILED") {
        return { success: false, error: t("La transacción falló en la red") };
      }
      await new Promise((r) => setTimeout(r, 2000));
    }
    return { success: false, error: t("La red demoró demasiado en confirmar") };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

function shouldFallbackToDemoPayer(error: string): boolean {
  return /origin|Failed to fetch|NetworkError|CORS|Error del relayer \(HTTP 403\)/i.test(error);
}

export async function submitRelayer(input: Submittable): Promise<SubmitResult> {
  let built: any;
  try {
    built = toBuiltTransaction(input);
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : String(err) };
  }

  const op = built.operations[0];
  const body =
    op?.type === "invokeHostFunction" && !hasSourceAccountAuth(built)
      ? {
          func: (op as Operation.InvokeHostFunction).func.toXDR("base64"),
          auth: ((op as Operation.InvokeHostFunction).auth ?? []).map((e) =>
            e.toXDR("base64"),
          ),
        }
      : { xdr: built.toXDR() };

  // En dev/preview va por el proxy mismo-origen "/relayer" de Vite: el
  // worker público no envía CORS y el navegador bloquearía el envío.
  // En producción la URL directa solo funcionará si el hosting publica
  // esa misma ruta como reverse-proxy (ver vite.config.ts).
  const endpoint = import.meta.env.DEV ? "/relayer" : RELAYER_PROXY_URL;

  let relayerError = "";
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const payload: any = await res.json().catch(() => undefined);
    if (!res.ok || payload?.success === false) {
      relayerError =
        payload?.error?.message || payload?.error || t("Error del relayer (HTTP {0})", res.status);
    } else {
      const hash = payload?.data?.hash;
      if (!hash) return { success: false, error: t("El relayer no devolvió hash") };
      return { success: true, hash };
    }
  } catch (err) {
    relayerError = err instanceof Error ? err.message : String(err);
  }

  // El worker público rechaza orígenes que no son el suyo (o la red cortó):
  // se envía la misma transacción con fee-bump de la cuenta demo de testnet.
  if (shouldFallbackToDemoPayer(relayerError)) {
    const fallback = await submitViaDemoFeePayer(built);
    if (fallback.success) return fallback;
    return {
      success: false,
      error: t("{0}; tampoco se pudo enviar con la cuenta sin huella ({1})", relayerError, fallback.error),
    };
  }
  return { success: false, error: relayerError };
}
