# Ofelta pooled orders · Soroban V2

[Home](../../README.md) / [Architecture](../../ARCHITECTURE.md) / Contract

[Source](contracts/ofelta_pooled/src/lib.rs) · [Tests](contracts/ofelta_pooled/src/test.rs) · [Deployment manifest and receipts](../../docs/liquidacion-usdz-v2.md)

The Rust contract escrows one token for group purchases. The deployed Testnet instance uses the USDZ Stellar Asset Contract. The browser marketplace uses a [separate payment service](../../backend/README.md).

## Build and test

Use Rust, Cargo, the `wasm32v1-none` target and Stellar CLI. The workspace pins dependencies with `Cargo.lock`. Run from `contracts/ofelta-pooled/`:

```sh
rustup target add wasm32v1-none
cargo test --locked
stellar contract build --optimize=false
```

Artifact: `target/wasm32v1-none/release/ofelta_pooled.wasm`. Native tests use the SDK's in-memory environment. They do not require a funded account.

## Interface

| Function | Caller and effect |
| --- | --- |
| `__constructor` | Sets operator, treasury and asset at deployment. No setter exists. |
| `policy` | Reads those addresses and `fee_bps` (100). |
| `create_order` | Operator only. Three strictly increasing thresholds and strictly decreasing positive prices. Up to 12 shops and 7 days. |
| `commit` | A participant authorizes `units × tier1_price` before the deadline. One commitment per address per order. |
| `get_order`, `get_commitment`, `current_price` | Read state, original deposit and current qualifying price. A missing price means the first tier has not been met. |
| `cancel_order` | Organizer only, before the deadline. Refunds every participant. |
| `close_order` | Anyone at or after the deadline. Applies the price for the number of distinct shops or refunds all deposits. Terminal orders cannot close again. |

A successful close pays the vendor **gross minus floor(gross / 100)** and the treasury the fee. A token transfer failure aborts the entire invocation. Fix the underlying account or trustline problem before retrying.

## Inspect V2 without submitting

Replace `YOUR_TESTNET_ALIAS` with a configured, funded Testnet CLI identity. These examples use a POSIX shell. `--send=no` restricts them to simulation.

```sh
ID=CC3R5VQVHB7I4ENJZSSCM4XOEVNAKA65DIRIVGFLSHE5ST6LJ3AQSQAV
stellar contract invoke --network testnet --id "$ID" --source-account YOUR_TESTNET_ALIAS --send=no -- policy
stellar contract invoke --network testnet --id "$ID" --source-account YOUR_TESTNET_ALIAS --send=no -- get_order --order_id 1
```

For a new Testnet instance, supply the desired public operator and treasury addresses and an existing asset contract ID. The recipients need the correct trustlines. Verify these immutable arguments before signing.

```sh
stellar contract deploy --network testnet --source-account YOUR_TESTNET_ALIAS \
  --wasm target/wasm32v1-none/release/ofelta_pooled.wasm \
  -- --operator "$OPERATOR" --treasury "$TREASURY" --asset "$ASSET_CONTRACT"
```

This creates a new instance. It does not migrate orders, update the browser client or move funds from the [original USDC deployment](../../docs/LEGACY.md).
