# Marketplace API · Node.js + SQLite

[Home](../README.md) / [Documentation](../docs/README.md) / Backend

[server.ts](server.ts) runs a single-process, local hackathon demo. It persists order history and test keys in SQLite, submits Stellar Testnet payments and serves JSON on `127.0.0.1:8787`.

```sh
npm ci
npm start
```

Use Node.js 22.18+ from this directory. `npm start` passes `--hackathon` and enables Node's TypeScript stripping. A warning about experimental SQLite support is expected on some Node versions.

| Process variable | Default | Effect |
| --- | --- | --- |
| `PORT` | `8787` | If changed, update the [Vite proxy](../frontend/vite.config.ts) or set the client's `VITE_API_URL`. |
| `OFELTA_DB` | `backend/data.sqlite` | Use an absolute path for a separate local database. |
| `SIMULATION_ENABLED` | Enabled by the hackathon startup command | `0` prevents startup. |
| `NODE_ENV` | Inherited | `production` prevents startup. |

Set variables in the shell before launching. The server does not read `.env` automatically. By default, browser origins are restricted to localhost and 127.0.0.1 on ports 5173 and 4173. In [Compose](../compose.yaml), `HOST=0.0.0.0` enables container networking and `PUBLIC_ORIGIN` replaces the development allowlist with one exact browser origin. See [Dokploy setup](../README.md#deploy-the-testnet-demo-on-dokploy).

## Payment lifecycle

A shop starts with S/3,000 in illustrative credit. Every new reservation snapshots the S/3.50 exchange rate and 100-basis-point commission. Older rows retain their original terms. The source of funds is the demo issuer, not a bank or the user's passkey wallet.

A worker uses RPC to confirm each reservation and, at the deadline, to settle or reverse it. A complete group pays the distributor and Ofelta in one transaction. An incomplete group returns the USDZ to its issuer and restores the shop's credit. The extra shops in the room do not make payments.

**Keep the database private.** Do not commit it or reset it between demos. Use a single server per database. Sign in from the same browser profile and origin for access to existing orders.

[HTTP reference](../docs/API.md) · [Run the integration test](../docs/TESTING.md) · [What the chain proves](../docs/liquidacion-usdz-v2.md)
