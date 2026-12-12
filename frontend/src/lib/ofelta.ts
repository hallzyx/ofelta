import { t } from "./i18n";
import {
  Asset,
  Contract,
  Keypair,
  Operation,
  TransactionBuilder,
  nativeToScVal,
  scValToNative,
  xdr,
} from "@stellar/stellar-sdk";
import { Server as RpcServer } from "@stellar/stellar-sdk/rpc";
import { basicNodeSigner } from "@stellar/stellar-sdk/contract";
import {
  DEPLOYER_PUBKEY,
  MAINNET_RPC,
  NETWORK_PASSPHRASE,
  OFELTA_CONTRACT_ID,
  REFLECTOR_USD_ORACLE,
  TESTNET_RPC,
  USDC_ISSUER,
} from "./config";
import { signWithPasskey } from "./passkey";
import { submitRelayer } from "./submit";
import { Client as OfeltaClient } from "../bindings/ofelta/src/index";

export const rpc = new RpcServer(TESTNET_RPC);
const rpcMainnet = new RpcServer(MAINNET_RPC);

export interface OnChainOrder {
  organizer: string;
  distributor: string;
  token: string;
  product: string;
  deadline: number;
  tier1Min: number;
  tier1PriceUsd: number;
  tier2Min: number;
  tier2PriceUsd: number;
  tier3Min: number;
  tier3PriceUsd: number;
  participants: string[];
  totalUnits: number;
  state: string;
}

const stroopsToUsd = (v: any): number => Number(BigInt(v ?? 0)) / 1e7;

async function simulate(
  server: RpcServer,
  contractId: string,
  method: string,
  args: xdr.ScVal[],
  sourcePub: string,
  passphrase: string,
) {
  const account = await server.getAccount(sourcePub);
  const contract = new Contract(contractId);
  const tx = new TransactionBuilder(account, {
    fee: "100000",
    networkPassphrase: passphrase,
  })
    .addOperation(contract.call(method, ...args))
    .setTimeout(120)
    .build();
  const sim: any = await server.simulateTransaction(tx);
  if (sim.error) throw new Error(sim.error);
  return scValToNative(sim.result.retval);
}

export async function readOrder(orderId = 1): Promise<OnChainOrder | null> {
  const raw: any = await simulate(
    rpc,
    OFELTA_CONTRACT_ID,
    "get_order",
    [nativeToScVal(orderId, { type: "u64" })],
    DEPLOYER_PUBKEY,
    NETWORK_PASSPHRASE,
  );
  if (!raw) return null;
  return {
    organizer: raw.organizer,
    distributor: raw.distributor,
    token: raw.token,
    product: raw.product,
    deadline: Number(raw.deadline),
    tier1Min: Number(raw.tier1_min),
    tier1PriceUsd: stroopsToUsd(raw.tier1_price),
    tier2Min: Number(raw.tier2_min),
    tier2PriceUsd: stroopsToUsd(raw.tier2_price),
    tier3Min: Number(raw.tier3_min),
    tier3PriceUsd: stroopsToUsd(raw.tier3_price),
    participants: raw.participants ?? [],
    totalUnits: Number(raw.total_units),
    state: raw.state,
  };
}

/**
 * Rescate de la plaza ya guardada en el contrato (get_commitment).
 * Sirve para restaurar Mis pedidos tras recargar o en otro navegador:
 * la plaza vive en la red, no solo en localStorage.
 */
export async function readMyCommitment(
  participant: string,
  orderId = 1,
): Promise<{ units: number; depositedUsd: number } | null> {
  try {
    const raw: any = await simulate(
      rpc,
      OFELTA_CONTRACT_ID,
      "get_commitment",
      [
        nativeToScVal(orderId, { type: "u64" }),
        nativeToScVal(participant, { type: "address" }),
      ],
      DEPLOYER_PUBKEY,
      NETWORK_PASSPHRASE,
    );
    if (!raw) return null;
    const units = Number(raw.units ?? 0);
    if (!units) return null;
    return { units, depositedUsd: stroopsToUsd(raw.deposited) };
  } catch { return null; }
}

export interface PenRate {
  penPerUsd: number;
  source: "Reflector" | "demo";
}

/**
 * PEN per USD read from the Reflector USD oracle (public feed, SEP-40
 * `lastprice` for asset PEN). Falls back to a labelled demo rate if the feed
 * call fails, so the demo never blocks on price display.
 */
export async function readPenRate(): Promise<PenRate> {
  try {
    const asset = xdr.ScVal.scvVec([
      xdr.ScVal.scvSymbol("Other"),
      xdr.ScVal.scvSymbol("PEN"),
    ]);
    // Any funded mainnet account works as simulation source; USD issuer is one.
    const source = "GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN";
    const priceData: any = await simulate(
      rpcMainnet,
      REFLECTOR_USD_ORACLE,
      "lastprice",
      [asset],
      source,
      "Public Global Stellar Network ; September 2015",
    );
    const decimals: any = await simulate(
      rpcMainnet,
      REFLECTOR_USD_ORACLE,
      "decimals",
      [],
      source,
      "Public Global Stellar Network ; September 2015",
    );
    const price = Number(BigInt(priceData.price)) / 10 ** Number(decimals);
    if (!price || price <= 0) throw new Error(t("PEN sin precio en el feed"));
    return { penPerUsd: 1 / price, source: "Reflector" };
  } catch {
    return { penPerUsd: 3.78, source: "demo" };
  }
}

// ---------------------------------------------------------------------------
// Demo signer (Ed25519, testnet only). The production bodeguero signer is the
// passkey smart wallet (lib/passkey.ts); this fallback exists so the demo runs
// on a PC without biometrics and judges can reproduce it with one click.
// The secret lives only in this browser's localStorage and controls a
// throwaway testnet account. NEVER reuse for real funds.
// ---------------------------------------------------------------------------

const DEMO_SECRET_KEY = "ofelta_demo_secret_v1";

export function getDemoKeypair(): Keypair {
  const saved = localStorage.getItem(DEMO_SECRET_KEY);
  if (saved) return Keypair.fromSecret(saved);
  const kp = Keypair.random();
  localStorage.setItem(DEMO_SECRET_KEY, kp.secret());
  return kp;
}

async function sendAndPoll(tx: any, signer: Keypair) {
  tx.sign(signer);
  const sent: any = await rpc.sendTransaction(tx);
  if (sent.status === "ERROR") throw new Error(t("Error de red: {0}", sent.errorResult?.toXDR?.() ?? sent.status));
  for (let i = 0; i < 15; i++) {
    const res: any = await rpc.getTransaction(sent.hash);
    if (res.status === "SUCCESS") return sent.hash as string;
    if (res.status === "FAILED") throw new Error(t("La transacción falló en la red"));
    await new Promise((r) => setTimeout(r, 2000));
  }
  throw new Error(t("La red demoró demasiado"));
}

export async function fundDemoAccount(
  kp: Keypair,
  log: (msg: string) => void,
): Promise<string> {
  const pub = kp.publicKey();
  log(t("Preparando tu cuenta…"));
  await fetch(`https://friendbot.stellar.org/?addr=${pub}`).catch(() => undefined);
  let account: any = await rpc.getAccount(pub).catch(async () => {
    await new Promise((r) => setTimeout(r, 2500));
    return rpc.getAccount(pub);
  });

  const usdc = new Asset("USDC", USDC_ISSUER);
  // Balances live on Horizon (rpc.getAccount returns a tx-building Account).
  const horizonAcc: any = await fetch(
    `https://horizon-testnet.stellar.org/accounts/${pub}`,
  )
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null);
  const hasTrustline = ((horizonAcc?.balances ?? []) as any[]).some(
    (b) => b.asset_code === "USDC",
  );
  if (!hasTrustline) {
    log(t("Abriendo espacio en tu cuenta…"));
    const tx = new TransactionBuilder(account, {
      fee: "100000",
      networkPassphrase: NETWORK_PASSPHRASE,
    })
      .addOperation(Operation.changeTrust({ asset: usdc }))
      .setTimeout(120)
      .build();
    await sendAndPoll(tx, kp);
    account = await rpc.getAccount(pub);
  }

  log(t("Dejando todo listo para tu plaza…"));
  const tx = new TransactionBuilder(account, {
    fee: "1000000",
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(
      Operation.pathPaymentStrictSend({
        sendAsset: Asset.native(),
        sendAmount: "500",
        destination: pub,
        destAsset: usdc,
        destMin: "80",
        path: [],
      }),
    )
    .setTimeout(120)
    .build();
  const hash = await sendAndPoll(tx, kp);
  log(t("Cuenta lista. Ya puedes guardar tu plaza."));
  return hash;
}

// Build a `commit` AssembledTransaction via the generated bindings client
// (stellar contract bindings typescript — spec embedded, no manual ScVal).
async function buildCommitAt(
  sourcePub: string,
  participant: string,
  orderId: number,
  units: number,
  signTransaction?: any,
): Promise<any> {
  const client = new OfeltaClient({
    contractId: OFELTA_CONTRACT_ID,
    networkPassphrase: NETWORK_PASSPHRASE,
    rpcUrl: TESTNET_RPC,
    publicKey: sourcePub,
  });
  const signerOpts = signTransaction
    ? {
        signTransaction: signTransaction.signTransaction ?? signTransaction,
        ...(signTransaction.signAuthEntry
          ? { signAuthEntry: signTransaction.signAuthEntry }
          : {}),
      }
    : {};
  return client.commit(
    { order_id: BigInt(orderId), participant, units },
    { publicKey: sourcePub, ...signerOpts },
  );
}

// The two concrete commit paths (kept explicit instead of a generic builder):
export async function commitWithDemoSigner(
  kp: Keypair,
  orderId: number,
  units: number,
): Promise<string> {
  // Invoker signing (participant == source): the signer is passed as
  // signTransaction and signAndSend signs + submits. signAuthEntries is only
  // for non-invoker entries (the passkey path below).
  const at: any = await buildCommitAt(
    kp.publicKey(),
    kp.publicKey(),
    orderId,
    units,
    basicNodeSigner(kp, NETWORK_PASSPHRASE),
  );
  const sent: any = await at.signAndSend();
  // SDK v16: signAndSend resolves a SentTransaction whose sendTransaction RPC
  // response carries the hash (getTransactionResponse may stay unpopulated
  // when no watcher is attached, so it cannot be the primary source).
  const hash =
    sent?.sendTransactionResponse?.hash ??
    sent?.getTransactionResponse?.hash ??
    sent?.hash;
  if (!hash) throw new Error(t("La transacción se envió pero la red no devolvió el hash"));
  return hash;
}

export async function commitWithPasskey(
  walletId: string,
  keyId: string,
  orderId: number,
  units: number,
): Promise<string> {
  // Fee/source account is the deployer; the participant auth entry is the
  // passkey smart wallet, signed by the bodeguero's passkey below.
  let at: any = await buildCommitAt(DEPLOYER_PUBKEY, walletId, orderId, units);
  at = await signWithPasskey(at, keyId);
  const res = await submitRelayer(at);
  if (!res.success || !res.hash) {
    throw new Error(res.error || t("No se pudo guardar tu plaza. Toca otra vez — tu plata no se movió."));
  }
  return res.hash;
}
