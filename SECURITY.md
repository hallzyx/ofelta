# Security and trust boundaries

[Home](README.md) / [Documentation](docs/README.md) / Security

**Scope: a Stellar Testnet demonstration, run locally or on Dokploy.** Ofelta does not process fiat payments or verify physical delivery. The internal review covers the [Rust escrow](contracts/ofelta-pooled/contracts/ofelta_pooled/src/lib.rs) and the [local settlement service](backend/server.ts). It is not an independent audit.

| Boundary | Current control | Remaining limitation |
| --- | --- | --- |
| Account access | Checkout verifies a passkey assertion or demo-key signature against a time-bound order challenge. The first accepted checkout pins the signer. | A browser-held bearer credential scopes reads. Signing out does not revoke a copied token. The browser-only key is local. |
| Custody | Separate issuer, reserve, distributor and treasury roles. Signed envelopes are stored for reconciliation. | The local server controls the keys and simulated credit. SQLite is not a production key vault. |
| Contract authorization | The constructor fixes the operator, token and treasury. Only the operator creates orders. Each participant approves its own deposit. | The operator chooses the vendor, pricing tiers and deadline. The contract cannot guarantee delivery. |
| Accounting | Checked arithmetic, one commitment per address per order, bounded participants, deadline enforcement and atomic transfer rollback. | Failed transfers can delay an entire batch. No separate withdrawal path exists for a permanently blocked recipient. |
| Availability | Anyone can invoke contract closing at or after the deadline. The web worker resumes pending work after restart. | No ledger timer automatically runs the contract. Monitor RPC availability, account trustlines, storage TTL, archived data and WASM retention. |

## Handling data

- Keep `backend/data.sqlite`, its journal files, environment overrides and signing keys out of source control, recordings and issue reports.
- Use dedicated Testnet accounts. Do not use a mainnet seed. The local service rejects production mode.
- Avoid treating the illustrated group count as evidence of independent deposits. Only the [V2 transaction record](docs/liquidacion-usdz-v2.md) proves the separate escrow example.

## Review and disclosure

Report sensitive findings privately to the repository maintainer. Share the affected revision, component, expected outcome and redacted evidence. Never include a private key, bearer credential, signed pending envelope or database dump.

Before real funds are considered, separate signer custody from the service, add revocable account sessions, plan recovery for blocked recipients and archived state, verify resource limits on the target network and commission an independent review.
