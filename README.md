<p align="center"><img src="frontend/public/favicon-ofelta.svg" width="68" alt="Ofelta storefront"></p>

# Ofelta · Buy together, pay less

![Stellar Testnet](https://img.shields.io/badge/Stellar-Testnet-142350) ![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6) ![Runtime](https://img.shields.io/badge/Node.js-22.18%2B-357444) ![Languages](https://img.shields.io/badge/UI-ES%20%2F%20EN-1B41C9) ![Stage](https://img.shields.io/badge/Hackathon-MVP-FFDC49)

**Ofelta helps neighborhood shops in Peru reach wholesale prices together.** Rosa needs one case of sunflower oil. Buying it alone costs S/52. In the demo, five shops can get the same case for S/41 each. Rosa saves S/11 without tying up her cash in extra inventory.

[Run locally](#run-locally) · [Dokploy](#deploy-the-testnet-demo-on-dokploy) · [Demo script](docs/DEMO.md) · [Architecture](ARCHITECTURE.md) · [Settlement evidence](docs/liquidacion-usdz-v2.md) · [All docs](docs/README.md)

![Ofelta’s English landing page showing the group buying proposal](docs/images/landing-en.webp)

## What to review in two minutes

| Question | Where to look |
| --- | --- |
| Why build this? | [Five-slide pitch](frontend/src/pages/PitchPage.tsx) · [PRODUCE, August 2026](https://www.producempresarial.pe/wp-content/uploads/2026/09/PPT_-Bodegueros_2025_04.08.2026_rev.pdf) reports **403,412** formal shops in 2025. This is market context, not Ofelta adoption. |
| What does a shopkeeper do? | [Browse offers](frontend/src/pages/OfertasPage.tsx), join an open round or start a group, reserve funds and follow the [order room](frontend/src/pages/SalaPage.tsx). |
| What actually moves on Stellar? | [The server](backend/server.ts) issues test USDZ to a reserve account and signs **classic Stellar payments** at closing. [Testnet integration test](backend/integration.test.ts). |
| What runs on Soroban? | [The separate Rust contract](contracts/ofelta-pooled/) escrows deposits, applies price tiers and splits proceeds. [Executed settlement](https://stellar.expert/explorer/testnet/tx/df0ac8aa8c23981ca0ec20268b6e20c95135715f2fb1e4ebfcd5160db50d0421). |
| How does Ofelta earn revenue? | On a successful new purchase, the distributor receives the final amount less a **1% commission**. No added buyer fee. No commission on refunds. |
| What is simulated? | The starting S/3,000 credit, other shops joining and fulfillment. **No real money or deliveries.** The web demo does not call the V2 escrow. [Trust boundaries](SECURITY.md). |

## Run locally

Use **Node.js 22.18+** with `node:sqlite`, npm, pnpm 10 and internet access for Testnet. Start both processes from the repository root in separate terminals. No API key or seed file is required.

**Terminal 1 — API**

```sh
cd backend
npm ci
npm start
```

**Terminal 2 — browser app**

```sh
cd frontend
pnpm install --frozen-lockfile
pnpm dev
```

Open [the pitch](http://localhost:5173/PPT), [the landing page](http://localhost:5173/) or [the marketplace](http://localhost:5173/bodega/ofertas). Use `localhost` for passkeys. The browser’s primary language selects Spanish for `es` and all `es-*` locales, English otherwise. Prices remain in Peruvian soles.

> **First run:** Creating a Testnet account or trustline can take time. A pending order is not a receipt. Check **My orders** before trying again. Keep `backend/data.sqlite` local: it contains test keys and order history.

## Deploy the Testnet demo on Dokploy

1. Create a **Docker Compose** application from this repository. Select `main` and set the Compose path to [`./compose.yaml`](compose.yaml).
2. Set `PUBLIC_ORIGIN=https://ofelta.example.com` in the Compose environment, replacing the example with your exact public origin. Use HTTPS for passkeys. Redeploy after changing it.
3. In **Domains**, route the hostname and path `/` to service **frontend**, container port **8080**, with HTTPS enabled. Traefik handles public ports. Leave **backend** private.
4. Open `/api/health` on that domain and check for `"ok":true` and `"network":"testnet"`. Then open `/PPT` or `/bodega/ofertas`.

Both services use only `expose`. [Nginx](frontend/nginx.conf) serves the SPA and proxies `/api/` to `backend:8787`. Keep one backend replica and retain the `ofelta-data` volume across redeploys. It holds SQLite history and Testnet keys at `/data/data.sqlite`. A fresh volume starts a separate demo with its own issuer; the local database is excluded from the image.

## Verify the project

| From | Command | Checks |
| --- | --- | --- |
| `frontend/` | `pnpm typecheck` · `pnpm lint` · `pnpm build` | TypeScript, oxlint, production bundle |
| `backend/` | `npm run typecheck` · `npm run lint` | API and test types, server lint |
| `backend/` | `npm run test:testnet` | Isolated database, live Testnet transfers, duplicate handling, restart and refunds |
| `contracts/ofelta-pooled/` | `cargo test --locked` | Native Soroban tests, including rollback and payout rules |

See [testing and troubleshooting](docs/TESTING.md) for prerequisites and expected results. The contract toolchain is optional for the browser demo.

## Project map

- [Frontend](frontend/README.md) — routes, browser language, account access and presentation controls.
- [Backend](backend/README.md) — local configuration, persistence and the [HTTP API](docs/API.md).
- [Soroban](contracts/ofelta-pooled/README.md) — build, order lifecycle, deployment and read-only verification.
- [Architecture](ARCHITECTURE.md) — service boundaries, state transitions and data ownership.
- [Documentation index](docs/README.md) — current guides, design history and the original USDC prototype.
