# Verification and troubleshooting

[Home](../README.md) / [Documentation](README.md) / Verification

## Local checks

Run the [setup](../README.md#run-locally) first. Use each command block in its indicated directory.

```sh
# frontend/
pnpm typecheck
pnpm lint
pnpm build
```

Vite writes `dist/`. A large-chunk advisory is a performance warning, not a failed build.

```sh
# backend/
npm run typecheck
npm run lint
npm run test:testnet
```

The [integration test](../backend/integration.test.ts) starts a separate API on port 18787 with temporary SQLite storage. It needs Node 22.18+, internet access, Friendbot, Stellar RPC and Horizon. It exercises expired rounds, duplicate submissions, signature validation, purchase ownership, server restart, payout and full refund. It checks both recipients and amounts from Horizon. It does not run the Soroban contract.

```sh
# contracts/ofelta-pooled/
cargo test --locked
```

This runs the [native Rust tests](../contracts/ofelta-pooled/contracts/ofelta_pooled/src/test.rs) without a live account. See the [contract guide](../contracts/ofelta-pooled/README.md) for the WASM build.

## Browser review

| Scenario | Expected result |
| --- | --- |
| Browser language `es-PE` or `es-ES` | Spanish UI, `lang="es"`, search for `aceite` |
| Browser language `en-US` or `fr-FR` | English UI, `lang="en"`, search for `oil` |
| Visitor starts a personal group | Access screen, then the selected product with creation intent intact |
| Cancel the second passkey prompt | No successful activation message; retry the pending step |
| Cancel order authorization | No successful receipt; check the same order before retrying if a request was sent |
| Complete a group, then refresh | A replacement round is available; the original purchase remains in history |
| Open the pitch and press Ctrl + . | Notes follow the active slide, including in the detached speaker window |

Review at phone and desktop widths. Check labels, accessible names, receipt links, long text, the bottom navigation and the sign-out path.

## Common problems

- **No offers:** open `/api/health` through the Vite server. Check that ports 5173 and 8787 are free and the backend is running.
- **Passkey unavailable:** use `localhost`, enable a device screen lock and check browser support. A QR prompt may require Bluetooth on both devices.
- **Payment still pending:** inspect the server console and order state. Testnet funding, trustlines or network submission may take time. Restart with the same database to resume reconciliation.
- **Empty account:** use the same browser profile, origin and sign-in method. Do not delete the SQLite file or clear browser storage to refresh the catalog.
- **Contract unavailable:** check the selected network, ledger retention and potential Testnet resets. A historical explorer link is not a deployment guarantee.
