import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { DatabaseSync } from "node:sqlite";
import { randomBytes, randomUUID, createHash } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import { Keypair } from "@stellar/stellar-sdk";

test(
  "Rondas, reservas, recuperación y cierre en Stellar Testnet",
  { timeout: 210000 },
  async (t) => {
    const dir = mkdtempSync(join(tmpdir(), "ofelta-test-"));
    const filename = join(dir, "isolated.sqlite");
    const base = "http://127.0.0.1:18787/api/";
    async function start() {
      const child = spawn(
        process.execPath,
        ["--experimental-strip-types", "server.ts", "--hackathon"],
        {
          env: { ...process.env, PORT: "18787", OFELTA_DB: filename },
          stdio: ["ignore", "pipe", "inherit"],
        },
      );
      await once(child.stdout, "data", { signal: AbortSignal.timeout(8000) });
      return child;
    }
    let child = await start();
    const db = new DatabaseSync(filename);
    db.exec("PRAGMA busy_timeout=5000");
    async function stop() {
      const closed = once(child, "exit");
      child.kill();
      await closed;
    }
    t.after(async () => {
      await stop();
      db.close();
      rmSync(dir, { recursive: true, force: true });
    });
    const token = randomBytes(32).toString("hex");
    const signer = Keypair.random();
    const headers = {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
    };
    const api = async (path: string) =>
      (await fetch(base + path, { headers })).json();
    const post = (payload: unknown) =>
      fetch(base + "checkout", {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });
    const sign = (source: number, personal = false) => {
      const id = randomUUID(),
        name = "Bodega QA",
        timestamp = Date.now();
      const owner = createHash("sha256").update(token).digest("hex");
      const data = JSON.stringify([
        "OFELTA",
        owner,
        id,
        source,
        personal,
        1,
        41,
        name,
        timestamp,
      ]);
      return {
        id,
        name,
        source,
        personal,
        units: 1,
        timestamp,
        signer: signer.publicKey(),
        signature: signer
          .sign(createHash("sha256").update(data).digest())
          .toString("base64url"),
      };
    };
    const oil = async () =>
      (await api("offers")).offers.find((o: { product: string }) =>
        o.product.startsWith("Aceite"),
      );
    const ids = new Set<number>();
    for (let i = 0; i < 12; i++) {
      const o = await oil();
      assert.equal(o.remaining, 2);
      ids.add(o.id);
      db.prepare("UPDATE offers SET deadline_ts=1 WHERE id=?").run(o.id);
    }
    assert.equal(ids.size, 12);
    const current = await oil();
    const first = sign(current.id);
    assert.equal((await post({ ...first, units: 2 })).status, 409);
    assert.equal((await post(sign(1))).status, 409);
    assert.equal((await post(first)).status, 200);
    assert.equal((await post(first)).status, 200);
    assert.equal((await post(sign(current.id))).status, 409);
    assert.equal((await api("account")).reserved, 41);
    async function waitFor(id: string, state: string) {
      for (let n = 0; n < 125; n++) {
        const order = await api("orders/" + id);
        if (order.state === state) return order;
        assert.notEqual(order.state, "failed");
        await delay(1000);
      }
      throw Error("No se alcanzó " + state);
    }
    const reserved = await waitFor(first.id, "held");
    assert.ok(reserved.hash);
    assert.equal(reserved.amountUsdz, "11.7142857");
    assert.equal(reserved.penPerUsdz, 3.5);
    const second = sign((await oil()).id, true);
    assert.equal((await post(second)).status, 200);
    const personal = await waitFor(second.id, "held");
    db.prepare("UPDATE offers SET deadline_ts=? WHERE id=?").run(
      Date.now() - 1,
      personal.offer.id,
    );
    for (let n = 0; n < 15 && (await oil()).id === current.id; n++)
      await delay(1000);
    assert.notEqual((await oil()).id, current.id);
    assert.equal((await api("orders/" + first.id)).offer.remaining, 0);
    db.prepare("UPDATE offers SET deadline_ts=? WHERE id=?").run(
      Date.now() - 1,
      current.id,
    );
    await stop();
    child = await start();
    const refund = await waitFor(second.id, "refunded");
    const settled = await waitFor(first.id, "settled");
    assert.ok(refund.closing && settled.closing);
    assert.equal(refund.payout, null);
    assert.deepEqual(settled.payout, {
      vendor: "11.5971429",
      fee: "0.1171428",
    });
    const payments = async (hash: string) => {
      const result = await fetch(
        "https://horizon-testnet.stellar.org/transactions/" +
          hash +
          "/operations",
      );
      assert.ok(result.ok);
      return (await result.json())._embedded.records.map(
        (op: { amount: string; to: string; asset_code: string }) => {
          assert.equal(op.asset_code, "USDZ");
          return [op.to, op.amount];
        },
      );
    };
    function recipient(role: string) {
      const row = db.prepare("SELECT v FROM meta WHERE k=?").get(role) as {
        v: string;
      };
      return Keypair.fromSecret(row.v).publicKey();
    }
    assert.deepEqual(await payments(settled.closing), [
      [recipient("vendor_secret"), "11.5971429"],
      [recipient("treasury_secret"), "0.1171428"],
    ]);
    assert.deepEqual(await payments(refund.closing), [
      [recipient("issuer_secret"), "11.7142857"],
    ]);
    const account = await api("account");
    assert.equal(account.orders.length, 2);
    assert.equal(account.available, 2959);
    assert.equal(account.reserved, 0);
    assert.equal(account.spent, 41);
    assert.equal(
      (
        await fetch(base + "orders/" + first.id, {
          headers: {
            Authorization: "Bearer " + randomBytes(32).toString("hex"),
          },
        })
      ).status,
      404,
    );
  },
);
