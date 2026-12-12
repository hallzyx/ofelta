# Original USDC prototype

> Historical record. See the [current demo](../README.md), [architecture](../ARCHITECTURE.md) and [V2 settlement report](liquidacion-usdz-v2.md) for the active implementation.

**Group purchasing for Peruvian neighborhood store owners, built on Stellar/Soroban.**

A neighborhood store (*bodega*) buying on its own pays the highest price. OFELTA pools orders from multiple stores so they can buy wholesale: the price per case **drops in tiers** as more stores join (S/52 → S/46 → S/41). If the minimum threshold is not reached, **everyone is automatically refunded** — no one has to chase down the organizer.

The problem comes from real-world experience: for a family running a neighborhood store (or selling goods as street vendors), buying small quantities at retail prices is the largest structural expense. The interface was designed for these users: amounts displayed in Peruvian soles, one large button per screen, confirmation using the phone’s fingerprint or unlock pattern, and zero crypto jargon.

The complete design system is documented in [`docs/diseno-ofelta.md`](diseno-ofelta.md), covering the brand concept (“OFERTA + Δ for a price drop”), a color palette with verified contrast ratios, Fraunces/Nunito/IBM Plex Mono typography, mapped Nielsen usability heuristics, and the information architecture for the landing page, store owner app, and dashboard.

## How the mechanism works

1. The association or distributor creates an order specifying the product, closing date, and **three price tiers** (e.g., S/52 per case for 2 or more stores, S/47 for 4 or more, and S/42 for 6 or more).
2. Each store reserves its spot by depositing funds at the **first-tier price** (the worst-case price).
3. When the order closes (or the organizer cancels it):
   - **If the minimum threshold was met:** the distributor is paid at the achieved tier price, and each store automatically receives a refund for the difference.
   - **If the minimum threshold was not met:** everyone receives a full refund.
4. Everything is recorded on-chain: anyone can verify deposits, price tiers, and settlements without relying on a trusted central operator.

## Smart contract (Soroban, Rust)

`contracts/ofelta-pooled/` — 5 tests (`cargo test`, all passing at the time of the prototype).

- `create_order`, `commit`, `close_order`, `cancel_order`, `get_order`, `get_commitment`, `current_price`.
- Holds tokens (USDC SAC in the demo) in escrow for each participant and processes settlement and refunds atomically when the order closes.

**Deployed on Stellar testnet** using the team identity `zkoster-admin` (`GATDWJ4KQSPP2SRREX6ZEXDW5ATVNEEEUZN6AX2LIWMEFZQXJF6BURTP`). Its private key is not in this repository — it resides in the owner’s wallet/CLI and is used only to sign organizer operations.

- Contract: [`CA5FGHHQGDY6JAUVPKTQ3ETONAJU6YWMNQ7JF74GHDGFMXSKWUECIDDG`](https://stellar.expert/explorer/testnet/contract/CA5FGHHQGDY6JAUVPKTQ3ETONAJU6YWMNQ7JF74GHDGFMXSKWUECIDDG) ([deployment transaction](https://stellar.expert/explorer/testnet/tx/ad20d0b67613cc0e78da5cef8c7987d8583b2b2a16bf9f7c264a632adf7496b6))
- Demo order #1, “Aceite 1L caja x12” (1 L cooking oil, case of 12), was open with an actual test commitment from the organizer, verified by calling `get_order` from the app.

## Ecosystem tools and why they were used

| Tool | Role in OFELTA |
|---|---|
| **Passkey Kit** (stellar/passkey-kit) | The store owner’s account is a Soroban smart wallet that uses a WebAuthn passkey (the phone’s fingerprint or unlock pattern) to sign transactions. No browser extension or seed phrase is required. Transactions are submitted with sponsored fees through SDF’s public relayer proxy. This removes the onboarding friction associated with conventional crypto wallets. |
| **Reflector** | Reads the public SEP-40 feed (`lastprice`) to display amounts in Peruvian soles (PEN/USD). If the feed is unavailable in the environment, the UI falls back to a demo exchange rate **explicitly labeled as such** in the technical panel. |
| **USDC (SAC) on Stellar testnet** | The token used for contract deposits and settlements. |
| **Stellar RPC / Horizon / Friendbot / testnet DEX** | Contract reads, demo account funding (XLM → USDC via path payment), and the desktop demo without biometric authentication. |

The prototype deliberately excluded Trustless Work (the contract already provides escrow with threshold-based refunds, making it redundant) and ZK (no genuine use case here). Cosmos Pay/Wallet and the Fystack/Gaian track were also excluded because they were awaiting confirmation from the organizers in the hackathon Q&A and therefore could not serve as foundations for the plan.

## Historical demo flow

These steps describe the original interface. To run today’s marketplace, see the [README](../README.md).

### Desktop demo flow (no physical fingerprint required)

1. `Entrar a mi pedido` (Access my order) → **Modo demo para PC** (Desktop demo mode): creates a testnet account in the browser using Friendbot XLM, a USDC trustline, and a DEX swap. The key is stored only in `localStorage`. **Never use this mode with real funds.**
2. Select the number of cases → **Guardar mi plaza** (Reserve my spot) → **Sí, guardar mi plaza** (Yes, reserve my spot): submits an actual commitment to the deployed contract, verifiable in the explorer.
3. The technical panel at the bottom displays the contract, the data source (on-chain vs. demo data), and the transaction hash.

### Biometric authentication

**Crear mi cuenta con huella** (Create my account with a fingerprint) uses Passkey Kit on testnet. It supports Windows Hello on Windows, the system fingerprint or unlock pattern on Android, and a cross-device QR code flow using a phone.

This flow was implemented using the SDK and public relayer. However, end-to-end biometric testing requires physical approval from the user on their device and could not be automated during the original development session.

## Building and deploying the contract

The original contract build and deployment workflow was:

```bash
cd contracts/ofelta-pooled
cargo test
stellar contract build
stellar contract deploy --wasm target/wasm32v1-none/release/ofelta_pooled.wasm \
  --source-account zkoster-admin --network testnet --alias ofelta-pooled
```

> Dependency note: `Cargo.lock` pins `ed25519-dalek` to 2.2.0 (`cargo update -p ed25519-dalek@3.0.0 --precise 2.2.0`) because `soroban-env-host` 26.1.3 does not compile against `ed25519-dalek` 3.x.

## Prototype status and known limitations

- **Testnet demo.** The contract had not been audited and used test funds. It was not production-ready.
- **Reflector:** Feed reading was implemented with a labeled demo fallback. The PEN feed did not respond from the development environment. The oracle’s testnet asset and endpoint still needed verification before final submission.
- **Production PEN → USDC funding:** A local on-ramp partner or anchor was still needed so store owners could fund their reservations without interacting with crypto directly. The demo addressed this through a testnet swap. This was the highest-priority product research task, not a minor implementation detail.
