import http from "node:http";
import { DatabaseSync } from "node:sqlite";
import { createHash, createPublicKey, verify } from "node:crypto";
import {
  Asset,
  Keypair,
  Memo,
  Networks,
  Operation,
  TransactionBuilder,
} from "@stellar/stellar-sdk";
import { Server as RpcServer } from "@stellar/stellar-sdk/rpc";
if (
  process.env.NODE_ENV === "production" ||
  !process.argv.includes("--hackathon") ||
  process.env.SIMULATION_ENABLED === "0"
)
  throw new Error("Solo disponible en modo hackathon local");
const PORT = Number(process.env.PORT || 8787);
const HOST = process.env.HOST || "127.0.0.1";
const publicOrigin = process.env.PUBLIC_ORIGIN
  ? new URL(process.env.PUBLIC_ORIGIN).origin
  : undefined;
const NAMES = [
  "Bodega Rosa",
  "Bodega El Sol",
  "Bodega Mary",
  "Bodega Tito",
  "Bodega Luna",
  "Bodega Pepe",
  "Bodega Ana",
  "Bodega Rony",
  "Bodega Luz",
  "Bodega Juan",
  "Bodega Carmen",
  "Bodega Pedro",
];

const db = new DatabaseSync(
  process.env.OFELTA_DB || new URL("./data.sqlite", import.meta.url),
);
db.exec(`
CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT);
CREATE TABLE IF NOT EXISTS wallets (
  id INTEGER PRIMARY KEY AUTOINCREMENT, public_key TEXT UNIQUE NOT NULL,
  secret TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'libre', created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS offers (
  id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL, distributor TEXT NOT NULL,
  product TEXT NOT NULL, unit_label TEXT NOT NULL, photo_url TEXT NOT NULL,
  price_pen REAL NOT NULL, was_pen REAL NOT NULL, target INT NOT NULL, baseline INT NOT NULL,
  deadline_ts INT NOT NULL, materialized INT NOT NULL DEFAULT 0, created_at INT NOT NULL);
CREATE TABLE IF NOT EXISTS participants (
  id INTEGER PRIMARY KEY AUTOINCREMENT, offer_id INT NOT NULL, wallet_id INT,
  wallet_pub TEXT NOT NULL, name TEXT NOT NULL, units INT NOT NULL DEFAULT 1,
  amount_usdz REAL NOT NULL DEFAULT 0, tx_hash TEXT, es_real INT NOT NULL DEFAULT 0,
  kind TEXT NOT NULL, created_at INT NOT NULL,
  UNIQUE(offer_id, wallet_pub));
CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT, offer_id INT NOT NULL, participant_id INT,
  type TEXT NOT NULL, payload TEXT, created_at INT NOT NULL);
`);
const PHOTOS = {
  aceite:
    "https://images.pexels.com/photos/31275834/pexels-photo-31275834.jpeg?auto=compress&cs=tinysrgb&w=900",
  agua: "https://images.pexels.com/photos/31699476/pexels-photo-31699476.jpeg?auto=compress&cs=tinysrgb&w=900",
  conserva:
    "https://images.pexels.com/photos/9797030/pexels-photo-9797030.jpeg?auto=compress&cs=tinysrgb&w=900",
};
const TEMPLATES = {
  aceite: {
    distributor: "Distribuidora Andina",
    product: "Aceite de girasol 1L · caja x12",
    unit_label: "/ caja",
    photo_url: PHOTOS.aceite,
    price_pen: 41,
    was_pen: 52,
    target: 5,
  },
  agua: {
    distributor: "Distribuidora del Pacífico",
    product: "Agua 3L · pack x6",
    unit_label: "/ pack",
    photo_url: PHOTOS.agua,
    price_pen: 31,
    was_pen: 38,
    target: 10,
  },
  conserva: {
    distributor: "Distribuidora Mar Azul",
    product: "Conserva de pescado · caja x24",
    unit_label: "/ caja",
    photo_url: PHOTOS.conserva,
    price_pen: 52,
    was_pen: 64,
    target: 8,
  },
};
type Offer = {
  id: number;
  kind: string;
  product: string;
  price_pen: number;
  target: number;
  baseline: number;
  deadline_ts: number;
};
type Order = {
  id: string;
  owner: string;
  offer_id: number;
  name: string;
  units: number;
  total: number;
  pen_per_usdz: number;
  fee_bps: number;
  state: string;
  paid: number;
  created: number;
  hash: string;
  closing: string;
  envelope: string | null;
  expires: number;
};
type Product = keyof typeof TEMPLATES;
db.exec("PRAGMA busy_timeout=5000");
const config: Record<Product, [number, number]> = {
  aceite: [3, 48],
  agua: [7, 96],
  conserva: [2, 30],
};
const START = 3000;
const PEN_PER_USDZ = 3.5;
const FEE_BPS = 100;
const now = Date.now;
const rpc = new RpcServer("https://soroban-testnet.stellar.org", {
  timeout: 12,
});
db.exec(`
CREATE TABLE IF NOT EXISTS purchases (
 id TEXT PRIMARY KEY,owner TEXT NOT NULL,signer TEXT NOT NULL,offer_id INTEGER NOT NULL,
 name TEXT NOT NULL,units INTEGER NOT NULL,total INTEGER NOT NULL,state TEXT NOT NULL,
 created INTEGER NOT NULL,paid INTEGER,hash TEXT,closing TEXT,envelope TEXT,expires INTEGER);
CREATE UNIQUE INDEX IF NOT EXISTS once_per_round ON purchases(owner,offer_id) WHERE state!='failed';
CREATE INDEX IF NOT EXISTS purchase_round ON purchases(offer_id);
CREATE TABLE IF NOT EXISTS shop_keys (owner TEXT PRIMARY KEY, signer TEXT NOT NULL);
`);
// Las reservas anteriores deben cerrarse con el mismo importe que se emitió.
if (
  !db
    .prepare("PRAGMA table_info(purchases)")
    .all()
    .some((c) => c.name === "pen_per_usdz")
) {
  db.exec(
    "ALTER TABLE purchases ADD COLUMN pen_per_usdz REAL NOT NULL DEFAULT 3.78",
  );
}
// Las reservas ya aceptadas conservan una comisión de cero.
if (
  !db
    .prepare("PRAGMA table_info(purchases)")
    .all()
    .some((c) => c.name === "fee_bps")
) {
  db.exec(
    "ALTER TABLE purchases ADD COLUMN fee_bps INTEGER NOT NULL DEFAULT 0 CHECK(fee_bps IN (0,100))",
  );
}
function one<T>(sql: string, ...args: (string | number)[]) {
  return db.prepare(sql).get(...args) as T | undefined;
}
function all<T>(sql: string, ...args: (string | number)[]) {
  return db.prepare(sql).all(...args) as T[];
}
function run(sql: string, ...args: (string | number | null)[]) {
  return db.prepare(sql).run(...args);
}
function atomic<T>(f: () => T) {
  db.exec("BEGIN IMMEDIATE");
  try {
    const value = f();
    db.exec("COMMIT");
    return value;
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}
function offer(id: number) {
  return one<Offer>("SELECT * FROM offers WHERE id=?", id);
}
function purchase(id: string) {
  return one<Order>("SELECT * FROM purchases WHERE id=?", id);
}
function summary(o: Offer) {
  const { baseline, others } = one<{ baseline: number; others: number }>(
    "SELECT count(*) FILTER(WHERE kind='baseline') baseline,count(*) FILTER(WHERE kind!='baseline') others FROM participants WHERE offer_id=?",
    o.id,
  )!;
  const joinedCount = Math.min(
    o.target,
    Math.max(o.baseline, baseline) + others,
  );
  return { ...o, joinedCount, remaining: o.target - joinedCount };
}
function insert(key: Product, personal = false) {
  const t = TEMPLATES[key],
    [baseline, hours] = config[key];
  return Number(
    run(
      `INSERT INTO offers(kind,distributor,product,unit_label,photo_url,price_pen,was_pen,target,baseline,deadline_ts,created_at)
 VALUES(?,?,?,?,?,?,?,?,?,?,?)`,
      personal ? "colecta" : "marketplace",
      t.distributor,
      t.product,
      t.unit_label,
      t.photo_url,
      t.price_pen,
      t.was_pen,
      t.target,
      personal ? 0 : baseline,
      now() + (personal ? 72 : hours) * 3600000,
      now(),
    ).lastInsertRowid,
  );
}
function catalog() {
  return (Object.keys(config) as Product[]).map((key) => {
    const latest = one<Offer>(
      "SELECT * FROM offers WHERE kind='marketplace' AND product=? ORDER BY id DESC LIMIT 1",
      TEMPLATES[key].product,
    );
    if (latest && latest.deadline_ts > now() && summary(latest).remaining)
      return summary(latest);
    return summary(offer(insert(key))!);
  });
}
function pendingCount(id: number) {
  return one<{ n: number }>(
    "SELECT COUNT(*) n FROM purchases WHERE offer_id=? AND state='pending'",
    id,
  )!.n;
}
function simulate(o: Offer, kind: string, i: number, at: number) {
  run(
    "INSERT OR IGNORE INTO participants(offer_id,wallet_pub,name,kind,created_at) VALUES(?,?,?,?,?)",
    o.id,
    `demo-${o.id}-${i}`,
    NAMES[(o.id + i) % NAMES.length],
    kind,
    at,
  );
}
function confirm(order: Order, hash: string) {
  const o = offer(order.offer_id)!,
    at = now();
  for (let i = 0; i < o.baseline; i++)
    simulate(o, "baseline", i, at - o.baseline + i);
  run(
    "INSERT INTO participants(offer_id,wallet_pub,name,units,amount_usdz,tx_hash,es_real,kind,created_at) VALUES(?,?,?,?,?,?,1,'real',?)",
    o.id,
    order.id,
    order.name,
    order.units,
    Number(amount(order)),
    hash,
    at,
  );
  run(
    "UPDATE purchases SET state='held',paid=?,envelope=NULL WHERE id=?",
    at,
    order.id,
  );
}
function tick() {
  const rows = all<{ offer_id: number; first: number }>(
    "SELECT offer_id,min(paid) AS first FROM purchases WHERE state='held' GROUP BY offer_id",
  );
  for (const { offer_id, first } of rows) {
    const o = offer(offer_id)!;
    if (o.deadline_ts <= now()) continue;
    const slots = summary(o).remaining - pendingCount(o.id);
    if (slots <= 0) continue;
    const n = one<{ n: number }>(
      "SELECT count(*) n FROM participants WHERE kind='trickle' AND offer_id=?",
      o.id,
    )!.n;
    const at = first + 6000 + n * 1000;
    if (now() >= at) simulate(o, "trickle", o.baseline + n, at);
  }
  catalog();
}
function view(order: Order) {
  const o = summary(offer(order.offer_id)!);
  const participants = all<{ name: string; kind: string; mine: number }>(
    "SELECT name,kind,wallet_pub=? AS mine FROM participants WHERE offer_id=? ORDER BY created_at,id",
    order.id,
    o.id,
  );
  return {
    id: order.id,
    offer: o,
    units: order.units,
    total: order.total,
    amountUsdz: amount(order),
    penPerUsdz: order.pen_per_usdz,
    feeBps: order.fee_bps,
    payout: order.state === "settled" ? split(order) : null,
    state: order.state,
    paid: order.paid,
    created: order.created,
    hash: order.paid ? order.hash : null,
    closing: ["settled", "refunded"].includes(order.state)
      ? order.closing
      : null,
    participants,
  };
}
function account(owner: string) {
  const orders = all<Order>(
    "SELECT * FROM purchases WHERE owner=? AND state!='failed' ORDER BY created DESC",
    owner,
  );
  const reserved = orders.reduce(
    (s, o) => s + (["held", "pending"].includes(o.state) ? o.total : 0),
    0,
  );
  const spent = orders.reduce(
    (s, o) => s + (o.state === "settled" ? o.total : 0),
    0,
  );
  return {
    initial: START,
    penPerUsdz: PEN_PER_USDZ,
    available: START - reserved - spent,
    reserved,
    spent,
    orders: orders.map(view),
  };
}

// Custodia de hackathon: un emisor, una caja de reservas y una distribuidora.
// Solo la parte confirmada por la persona se financia. Las demás plazas son ilustrativas.
function getKey(role: string) {
  const record = one<{ v: string }>("SELECT v FROM meta WHERE k=?", role);
  if (record) return Keypair.fromSecret(record.v);
  const pool =
    role === "issuer_secret"
      ? null
      : one<{ id: number; secret: string }>(
          "SELECT id,secret FROM wallets WHERE status='libre' ORDER BY id LIMIT 1",
        );
  const key = pool ? Keypair.fromSecret(pool.secret) : Keypair.random();
  atomic(() => {
    if (pool) run("UPDATE wallets SET status=? WHERE id=?", role, pool.id);
    run("INSERT INTO meta(k,v) VALUES(?,?)", role, key.secret());
  });
  return key;
}
const amount = (o: Order) => (o.total / o.pen_per_usdz).toFixed(7);
// En USDZ se liquida con siete decimales, sin redondear dos veces.
function split(order: Order) {
  const gross = BigInt(amount(order).replace(".", ""));
  const fee = (gross * BigInt(order.fee_bps)) / 10_000n;
  const format = (n: bigint) =>
    `${n / 10000000n}.${String(n % 10000000n).padStart(7, "0")}`;
  return { vendor: format(gross - fee), fee: format(fee) };
}
const ready = new Set<string>();
async function processOrder(order: Order) {
  const reserving = order.state === "pending";
  const o = offer(order.offer_id)!;
  const full = !summary(o).remaining;
  const issuer = getKey("issuer_secret"),
    vault = getKey("reserve_secret"),
    vendor = getKey("vendor_secret");
  const treasury =
    !reserving && full && order.fee_bps ? getKey("treasury_secret") : null;
  const asset = new Asset("USDZ", issuer.publicKey());
  const source = reserving ? issuer : vault;
  let hash = reserving ? order.hash : order.closing;
  let envelope = order.envelope;
  if (!envelope) {
    if (
      reserving &&
      (o.deadline_ts <= now() + 10000 || now() - order.created > 120000)
    ) {
      run("UPDATE purchases SET state='failed' WHERE id=?", order.id);
      return;
    }
    const required =
      reserving || !full ? [issuer, vault] : [vault, vendor, treasury];
    for (const kp of required) {
      if (!kp || ready.has(kp.publicKey())) continue;
      const url =
        "https://horizon-testnet.stellar.org/accounts/" + kp.publicKey();
      let resp = await fetch(url, { signal: AbortSignal.timeout(9000) });
      if (resp.status === 404) {
        await fetch("https://friendbot.stellar.org/?addr=" + kp.publicKey(), {
          signal: AbortSignal.timeout(18000),
        });
        resp = await fetch(url, { signal: AbortSignal.timeout(9000) });
      }
      if (!resp.ok) throw new Error("Cuenta no disponible");
      if (
        kp !== issuer &&
        !(await resp.json()).balances.some(
          (b: { asset_code: string; asset_issuer: string }) =>
            b.asset_code === "USDZ" && b.asset_issuer === issuer.publicKey(),
        )
      ) {
        const trust = new TransactionBuilder(
          await rpc.getAccount(kp.publicKey()),
          { networkPassphrase: Networks.TESTNET, fee: "10000" },
        )
          .addOperation(Operation.changeTrust({ asset }))
          .setTimeout(60)
          .build();
        trust.sign(kp);
        const sent = await rpc.sendTransaction(trust);
        if (sent.status === "ERROR")
          throw new Error("No se pudo preparar USDZ");
        for (let n = 0; n < 15; n++) {
          await new Promise((resolve) => setTimeout(resolve, 1000));
          if ((await rpc.getTransaction(sent.hash)).status === "SUCCESS") break;
        }
        if ((await rpc.getTransaction(sent.hash)).status !== "SUCCESS")
          throw new Error("Cuenta pendiente");
      }
      ready.add(kp.publicKey());
    }
    const acct = await rpc.getAccount(source.publicKey());
    const expires = Math.floor(
      Math.min(now() + 90000, reserving ? o.deadline_ts : Infinity) / 1000,
    );
    if (expires * 1000 < now() + 5000) return;
    const transfer = (to: Keypair, value: string) =>
      Operation.payment({ destination: to.publicKey(), asset, amount: value });
    const builder = new TransactionBuilder(acct, {
      fee: "10000",
      networkPassphrase: Networks.TESTNET,
    }).addMemo(Memo.text("OF-" + order.id.slice(0, 20)));
    if (reserving || !full) {
      builder.addOperation(transfer(reserving ? vault : issuer, amount(order)));
    } else {
      const { vendor: net, fee } = split(order);
      builder.addOperation(transfer(vendor, net));
      // Ambas operaciones se confirman o se revierten juntas.
      if (fee !== "0.0000000") {
        if (!treasury) throw new Error("Tesorería no disponible");
        builder.addOperation(transfer(treasury, fee));
      }
    }
    const tx = builder.setTimebounds(0, expires).build();
    tx.sign(source);
    hash = tx.hash().toString("hex");
    envelope = tx.toXDR();
    run(
      `UPDATE purchases SET ${reserving ? "hash" : "closing"}=?,envelope=?,expires=? WHERE id=?`,
      hash,
      envelope,
      expires,
      order.id,
    );
  }
  // Tras una caída, consultar y reenviar únicamente el mismo sobre firmado.
  const result = await rpc.getTransaction(hash);
  if (result.status === "SUCCESS") {
    atomic(() => {
      if (reserving) confirm(order, hash);
      else
        run(
          "UPDATE purchases SET state=?,envelope=NULL WHERE id=?",
          full ? "settled" : "refunded",
          order.id,
        );
    });
    return;
  }
  if (
    result.status === "FAILED" ||
    (order.expires && result.latestLedgerCloseTime > order.expires + 5)
  ) {
    run(
      "UPDATE purchases SET state=?,envelope=NULL WHERE id=?",
      reserving ? "failed" : "held",
      order.id,
    );
    return;
  }
  if (!order.envelope || now() - order.created > 15000)
    await rpc.sendTransaction(
      TransactionBuilder.fromXDR(envelope, Networks.TESTNET),
    );
}
let running = false;
async function worker() {
  if (running) return;
  running = true;
  try {
    const item = one<Order>(
      `SELECT p.* FROM purchases p JOIN offers o ON p.offer_id=o.id
 WHERE p.state='pending' OR (p.state='held' AND o.deadline_ts<=? AND NOT EXISTS(SELECT 1 FROM purchases q WHERE q.offer_id=p.offer_id AND q.state='pending'))
 ORDER BY (p.envelope IS NOT NULL) DESC,p.created LIMIT 1`,
      now(),
    );
    if (item) await processOrder(item);
  } catch (e) {
    console.error(
      "Stellar:",
      e instanceof Error ? e.message : "conexión pendiente",
    );
  } finally {
    running = false;
  }
}
const digest = (value: string | Buffer) =>
  createHash("sha256").update(value).digest();
class Bad extends Error {}
function check(value: unknown, message: string): asserts value {
  if (!value) throw new Bad(message);
}
interface Checkout {
  id: string;
  source: number;
  personal: boolean;
  units: number;
  name: string;
  timestamp: number;
  signer: string;
  signature: string;
  client?: string;
  authenticator?: string;
}
function checkout(owner: string, b: Checkout, origin: string) {
  check(
    typeof b.id === "string" &&
      /^[a-f0-9-]{36}$/.test(b.id) &&
      typeof b.name === "string" &&
      b.name.trim() &&
      b.name.length <= 120 &&
      typeof b.personal === "boolean" &&
      Number.isSafeInteger(b.source) &&
      Number.isSafeInteger(b.units) &&
      b.units >= 1 &&
      b.units <= 24,
    "Revisa el pedido.",
  );
  const existing = purchase(b.id);
  if (existing) {
    check(existing.owner === owner, "Pedido no disponible.");
    return view(existing);
  }
  const o = offer(b.source);
  check(o && o.kind === "marketplace", "No encontramos el producto.");
  check(
    Math.abs(now() - b.timestamp) < 240000,
    "La confirmación venció. Revisa el pedido otra vez.",
  );
  const total = b.units * o.price_pen;
  const proof = digest(
    JSON.stringify([
      "OFELTA",
      owner,
      b.id,
      b.source,
      b.personal,
      b.units,
      total,
      b.name,
      b.timestamp,
    ]),
  );
  let valid = false;
  try {
    const sig = Buffer.from(b.signature, "base64url");
    if (b.signer.startsWith("G"))
      valid = Keypair.fromPublicKey(b.signer).verify(proof, sig);
    else if (b.signer.startsWith("P:") && b.client && b.authenticator) {
      const key = Buffer.from(b.signer.slice(2), "base64url");
      const data = Buffer.from(b.client, "base64url"),
        auth = Buffer.from(b.authenticator, "base64url");
      const payload = JSON.parse(data.toString());
      const pub = createPublicKey({
        format: "jwk",
        key: {
          kty: "EC",
          crv: "P-256",
          x: key.subarray(1, 33).toString("base64url"),
          y: key.subarray(33).toString("base64url"),
        },
      });
      valid =
        key.length === 65 &&
        key[0] === 4 &&
        payload.type === "webauthn.get" &&
        payload.challenge === proof.toString("base64url") &&
        payload.origin === origin &&
        !payload.crossOrigin &&
        auth.subarray(0, 32).equals(digest(new URL(origin).hostname)) &&
        (auth[32] & 5) === 5 &&
        verify("sha256", Buffer.concat([auth, digest(data)]), pub, sig);
    }
  } catch {
    valid = false;
  }
  check(valid, "No se pudo verificar tu confirmación.");
  const previous = one<{ signer: string }>(
    "SELECT signer FROM shop_keys WHERE owner=?",
    owner,
  );
  check(
    !previous || previous.signer === b.signer,
    "Usa la llave de tu cuenta.",
  );
  check(
    account(owner).available >= total,
    "El saldo disponible no alcanza para este pedido.",
  );
  const key = (Object.keys(config) as Product[]).find(
    (k) => TEMPLATES[k].product === o.product,
  );
  check(key, "Producto no disponible.");
  if (!b.personal) {
    check(
      o.deadline_ts > now() + 10000 &&
        summary(o).remaining > pendingCount(o.id),
      "Esta ronda ya no tiene cupos. Vuelve a Ofertas para ver la siguiente.",
    );
    check(
      !one(
        "SELECT id FROM purchases WHERE owner=? AND offer_id=? AND state!='failed'",
        owner,
        o.id,
      ),
      "Ya tienes un pedido en esta ronda. Revísalo en Mis pedidos.",
    );
  }
  const target = b.personal ? insert(key, true) : o.id;
  run("INSERT OR IGNORE INTO shop_keys VALUES(?,?)", owner, b.signer);
  run(
    "INSERT INTO purchases(id,owner,signer,offer_id,name,units,total,state,created,pen_per_usdz,fee_bps) VALUES(?,?,?,?,?,?,?,'pending',?,?,?)",
    b.id,
    owner,
    b.signer,
    target,
    b.name.trim(),
    b.units,
    total,
    now(),
    PEN_PER_USDZ,
    FEE_BPS,
  );
  return view(purchase(b.id)!);
}
const app = http.createServer(async (req, res) => {
  const origin = req.headers.origin || "";
  const send = (status: number, body: unknown) => {
    res.writeHead(status, {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    });
    res.end(JSON.stringify(body));
  };
  if (
    origin &&
    (publicOrigin
      ? origin !== publicOrigin
      : !/^http:\/\/(localhost|127\.0\.0\.1):(?:5173|4173)$/.test(origin))
  )
    return send(403, { error: "Origen no permitido" });
  if (origin) res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  if (req.method === "OPTIONS") return send(204, {});
  try {
    const path = new URL(req.url!, "http://localhost").pathname;
    if (path === "/api/health")
      return send(200, {
        ok: true,
        simulation: true,
        network: "testnet",
        poolWallets: one<{ n: number }>("SELECT count(*) n FROM wallets")!.n,
        usdzIssuer: getKey("issuer_secret").publicKey(),
      });
    if (path === "/api/offers" && req.method === "GET")
      return send(200, { offers: atomic(catalog) });
    if (/^\/api\/offers\/\d+$/.test(path)) {
      const o = offer(Number(path.split("/")[3]));
      if (!o) return send(404, { error: "Oferta no encontrada" });
      return send(200, { offer: summary(o) });
    }
    const token = req.headers.authorization?.match(
      /^Bearer ([a-f0-9]{64})$/,
    )?.[1];
    if (!token) return send(401, { error: "Vuelve a iniciar sesión." });
    const owner = digest(token).toString("hex");
    if (req.method === "GET" && path === "/api/account")
      return send(200, account(owner));
    if (req.method === "POST" && path === "/api/checkout") {
      let raw = "";
      for await (const chunk of req) {
        raw += chunk;
        check(raw.length < 16000, "Pedido demasiado grande");
      }
      const input = JSON.parse(raw);
      const result = atomic(() => checkout(owner, input, origin));
      void worker();
      return send(200, result);
    }
    if (req.method === "GET" && path.startsWith("/api/orders/")) {
      const item = purchase(path.split("/")[3]);
      if (!item || item.owner !== owner)
        return send(404, { error: "Este pedido no está en tu cuenta." });
      return send(200, view(item));
    }
    send(404, { error: "Ruta no disponible" });
  } catch (e) {
    send(e instanceof Bad ? 409 : 500, {
      error:
        e instanceof Bad
          ? e.message
          : "No pudimos procesar la solicitud. Revisa Mis pedidos antes de volver a intentar.",
    });
  }
});
tick();
setInterval(tick, 500);
setInterval(worker, 1200);
app.listen(PORT, HOST, () =>
  console.log("OFELTA · hackathon local · Stellar Testnet · " + PORT),
);
