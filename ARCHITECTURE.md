# Architecture

[Home](README.md) / [Documentation](docs/README.md) / Architecture

Ofelta has two independently verifiable payment paths. **The web app uses the local server.** The Soroban contract is a separately deployed implementation of pooled escrow. Sharing a token standard and commission rule does not connect these paths.

```mermaid
flowchart LR
  Shop["Shopkeeper"] --> UI["React app"]
  UI -->|"/api via Vite"| API["Node HTTP server"]
  UI -->|"Passkey setup"| Wallet["WebAuthn / smart wallet"]
  API <-->|"orders and signed envelopes"| DB[("SQLite")]
  API -->|"classic payments"| Net["Stellar Testnet"]
  Operator["CLI or contract client"] --> Pool["Soroban V2"]
  Pool -->|"USDZ transfers"| SAC["Stellar Asset Contract"]
  SAC --> Net
```

## Browser to receipt

1. **Browse.** [App.tsx](frontend/src/App.tsx) routes public visitors to offers. [BodegueroShell](frontend/src/pages/BodegueroShell.tsx) retains an allowed return path while the user signs in. The optional `crear=1` flag starts a personal group.
2. **Authorize.** [The client](frontend/src/lib/api.ts) hashes the order fields. A passkey assertion or a browser-held demo key signs that challenge. This is approval of an order, not a signed transfer from the buyer's wallet.
3. **Reserve capacity.** The [HTTP service](backend/server.ts) verifies the proof, recomputes the total and checks funds and capacity inside a SQLite transaction. The request ID makes a retry idempotent. An active owner may have only one order per round.
4. **Confirm payment.** A worker persists a signed envelope and its hash before submitting it to Stellar RPC. A positive network result moves an order to `held`. The room opens about three seconds after confirmation. From six seconds onward, one illustrative arrival is scheduled per second while capacity remains.
5. **Close.** Filling a round opens a replacement in the catalog. Settlement still waits for the original deadline. The worker resolves pending payments before deciding the outcome. A completed order pays the vendor and treasury atomically. A shortfall returns the test tokens to the issuer and releases the buyer’s app credit.

```mermaid
stateDiagram-v2
  [*] --> pending: accepted
  pending --> held: confirmed on Stellar
  pending --> failed: failed or expired
  held --> settled: full at deadline
  held --> refunded: short at deadline
  failed --> [*]
  settled --> [*]
  refunded --> [*]
```

A lost connection is not proof of failure. On restart the worker checks the stored hash and can resubmit the same signed envelope. The app polls the API for status. A failed closing transaction leaves the order held for retry.

## Ownership and amounts

| Data | Authority | Important constraint |
| --- | --- | --- |
| Display language | Browser, [translation catalog](frontend/src/lib/i18n.ts) | Product identifiers, signed details and account names are not translated. |
| Browser identity | Local storage, passkey kit | A per-identity bearer credential scopes API reads. Reusing a passkey on another profile does not restore that local token. |
| Offers and participants | SQLite `offers`, `participants` | A round's ID is stable; multiple units still count as one shop. Simulated participants have no deposits. |
| Orders | SQLite `purchases`, `shop_keys` | Exchange rate and fee terms are recorded per purchase. Available credit excludes pending, held and spent amounts. |
| Funds | Stellar Testnet | USDZ uses seven decimal places. `1 USDZ = S/3.50` is a demo constant, not a live FX quote. |
| Test identities | SQLite `meta`, `wallets` | Local keys sign classic transactions. A fresh database may use a different issuer than the deployed contract. |

## Contract boundary

[The Rust contract](contracts/ofelta-pooled/contracts/ofelta_pooled/src/lib.rs) counts distinct participants, not units, when selecting one of three price tiers. Participants deposit at the highest price. At closing the contract returns any excess and splits the final total. The web catalog instead quotes a fixed group price; the landing calculator is an illustration. [Settlement report](docs/liquidacion-usdz-v2.md) · [Security limits](SECURITY.md).
