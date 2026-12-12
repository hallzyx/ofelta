import { t, localized, locale } from "./i18n";
import { Buffer } from "buffer";
import { startAuthentication } from "@simplewebauthn/browser";
import { pkStorage } from "./passkey";
import { getDemoKeypair } from "./ofelta";
import type { Auth } from "../pages/BodegueroShell";

const API_BASE = import.meta.env.VITE_API_URL ?? "";
export interface Offer {
  id: number;
  kind: string;
  distributor: string;
  product: string;
  unit_label: string;
  photo_url: string;
  price_pen: number;
  was_pen: number;
  target: number;
  baseline: number;
  deadline_ts: number;
  joinedCount: number;
  remaining: number;
}
export interface Order {
  id: string;
  offer: Offer;
  units: number;
  total: number;
  amountUsdz: string;
  feeBps: number;
  payout: { vendor: string; fee: string } | null;
  penPerUsdz: number;
  created: number;
  paid: number | null;
  state: "pending" | "held" | "settled" | "refunded" | "failed";
  hash: string | null;
  closing: string | null;
  participants: { name: string; kind: string; mine: number }[];
}
export interface Account {
  initial: number;
  penPerUsdz: number;
  available: number;
  reserved: number;
  spent: number;
  orders: Order[];
}
export type Identity = NonNullable<Auth>;
function sessionKey(auth: Identity) {
  const key =
    "ofelta_shop_" + (auth.kind === "demo" ? auth.pubkey : auth.walletId);
  let token = localStorage.getItem(key);
  if (!token) {
    token = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString(
      "hex",
    );
    localStorage.setItem(key, token);
  }
  return token;
}
async function request<T>(
  path: string,
  auth?: Identity,
  body?: unknown,
): Promise<T> {
  const headers = new Headers();
  if (auth) headers.set("Authorization", "Bearer " + sessionKey(auth));
  if (body) headers.set("Content-Type", "application/json");
  const res = await fetch(API_BASE + "/api/" + path, {
    method: body ? "POST" : "GET",
    headers,
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(12000),
  }).catch(() => {
    throw new Error(t("No hay conexión con Ofelta. Vuelve a intentarlo."));
  });
  const result = await res.json().catch(() => null);
  if (!res.ok || !result)
    throw new Error(
      (result?.error && localized(result.error)) || t("Ofelta no está disponible. Intenta de nuevo."),
    );
  return result;
}
export const fetchOffers = async () =>
  (await request<{ offers: Offer[] }>("offers")).offers;
export const fetchOffer = async (id: number) =>
  (await request<{ offer: Offer }>("offers/" + id)).offer;
export const fetchAccount = (auth: Identity) =>
  request<Account>("account", auth);
export const fetchOrder = (auth: Identity, id: string) =>
  request<Order>("orders/" + id, auth);
const hash = async (value: string) =>
  Buffer.from(
    await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)),
  );
const base64url = (bytes: Uint8Array) =>
  Buffer.from(bytes)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
export async function checkout(
  auth: Identity,
  offer: Offer,
  personal: boolean,
  units: number,
  name: string,
  id: string,
  onSend: () => void,
) {
  const timestamp = Date.now();
  const owner = (await hash(sessionKey(auth))).toString("hex");
  const challenge = await hash(
    JSON.stringify([
      "OFELTA",
      owner,
      id,
      offer.id,
      personal,
      units,
      units * offer.price_pen,
      name,
      timestamp,
    ]),
  );
  const payload = { id, source: offer.id, personal, units, name, timestamp };
  let proof;
  if (auth.kind === "demo") {
    const kp = getDemoKeypair();
    if (kp.publicKey() !== auth.pubkey)
      throw new Error(t("Vuelve a entrar con tu cuenta."));
    proof = { signer: auth.pubkey, signature: base64url(kp.sign(challenge)) };
  } else {
    const record = (await pkStorage.getAll()).find(
      (item) => item.keyId === auth.keyId && item.contractId === auth.walletId,
    );
    if (!record) throw new Error(t("Vuelve a iniciar sesión con tu llave."));
    const { response } = await startAuthentication({
      optionsJSON: {
        challenge: base64url(challenge),
        rpId: location.hostname,
        timeout: 180000,
        userVerification: "required",
        allowCredentials: [{ type: "public-key", id: auth.keyId }],
      },
    }).catch(() => {
      throw new Error(
        t("No recibimos tu confirmación. No se reservó dinero. Puedes volver a intentarlo."),
      );
    });
    proof = {
      signer: "P:" + base64url(record.publicKey),
      client: response.clientDataJSON,
      authenticator: response.authenticatorData,
      signature: response.signature,
    };
  }
  onSend();
  return request<Order>("checkout", auth, { ...payload, ...proof });
}
export function photo(o: Offer) {
  return `/producto-${o.product.startsWith("Aceite") ? 0 : o.product.startsWith("Agua") ? 1 : 2}.webp`;
}
export function dateLabel(ts: number) {
  return new Date(ts).toLocaleString(locale, {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Lima",
  });
}
export function deadlineLabel(ts: number): string {
  const days = Math.ceil((ts - Date.now()) / 86400000);
  if (days <= 0) return t("Cierra hoy");
  if (days === 1) return t("Cierra mañana");
  return t("Cierra en {0} días", days);
}

export function equivalent(pen: number, rate: number) {
  return "≈ " + (pen / rate).toFixed(2) + " USDZ";
}
