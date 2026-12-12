# OFELTA v2.0 — Group buying marketplace + simulation backend (demo)

> Historical design record. For current behavior, see the [documentation map](README.md).

Status: implementation proposal. Source: client brainstorming session (voice notes, intentionally unstructured).
Golden rule: shopkeeper simulation exists ONLY in demo mode. In production, the backend
never creates fake participants; the fill engine does not run unless the demo flag is enabled.
Client-approved scope: a hackathon MVP, simulated by design, but with NO shortcuts
on quality. The user experience must feel polished and real (nothing slapdash).

## 1. What changes from v1

v1 (current): a single order (#1) on testnet, a single visible account (the user's),
and prior deposits by the team representing the other participants. No dedicated backend.

v2: an offer marketplace + a dedicated backend (Node TS + SQLite) that:
- Publishes offers from partner distributors (and lets users create their own).
- Maintains a pool of reusable wallets funded with the project's own USDZ token.
- Once the real user joins, adds shopkeepers from the pool one at a time,
  every 1–2.5 s, until all slots are filled, sending events to the UI (“in queue”).

## 2. Actors

- Shopkeeper (real user): signs in with a passkey (or without a fingerprint on PC), joins an offer
  or starts a group buy, and pays their share from their wallet.
- Distributor/partner: publishes offers (in the v2 demo: seeded by the backend/catalog;
  distributor dashboard = phase 2).
- Backend: order organizer, USDZ issuer, simulated wallet pool, scheduler.

## 3. Flows

### A. Join an existing offer (marketplace)
1. The user signs in with a passkey.
2. They see the offer catalog: product, distributor, price per box by tier,
   shops already in / still needed, and offer duration (set by the distributor at publication:
   2 days, 7 days, etc.). The offer expiration date IS the escrow closing date.
3. Select offer -> select boxes -> confirm with fingerprint (pay ONLY their share).
4. Approved timing (timeline):
   - t+0s: user payment confirmed.
   - t+3s: the UI redirects the user to the offer room: “You're now part of this offer.”
   - t+6s: after a 3 s pause, filling begins.
   - From t+6s: ONE shopkeeper joins per second (~1 s, jitter 0.8–1.4 s),
     each triggering a friendly message such as “Hang tight, other shops are
     joining your order.” Filling 9 slots takes ~15 s from payment.

### B. Start my group buy
1. The user selects a product from the catalog (e.g., a pack of 3L water bottles) and the number of boxes.
2. The system sets the threshold (e.g., 10 shops), price tiers (starting at the
   catalog price, with drops at intermediate thresholds and the maximum threshold),
   and duration: the group buy inherits the product's standard duration (demo default:
   3 days). For marketplace offers, the distributor sets the duration at publication,
   and the same expiration date applies to the escrow.
3. The user is the first to join and pays their share.
4. The same fill engine as in flow A runs until all slots are filled.

Terminology note: never use the technical term “order” in the UI; always use “offer” / “group buy” / “buying group.”

## 4. USDZ token (custom SAC)

- Proprietary Stellar asset USDZ, issued by the backend account (key stored only in the server's `.env`).
- Unlimited supply (minted on demand): removes the USDC faucet limit.
- The UI continues to display SOLES; the backend manages USDZ<->PEN conversion
  (offer prices stored in PEN, converted to USDZ at order creation).
- Each wallet in the pool needs an account funded with XLM (reserve + fees, minimum
  ~2 XLM) and a USDZ trustline before receiving/minting tokens. Cost per new wallet:
  one-time initial funding; reuse costs ~0.

## 5. Fill engine (scheduler)

**Lazy account/slot creation (approved):** catalog counters
(“3 in”) represent ADVERTISED slots, not wallets yet. The backend does NOT create wallets
at application startup or offer publication. Only when a real user
joins and pays does the backend materialize those slots: it creates the on-chain order if it does not yet exist,
draws wallets from the pool (creating new ones only if the pool is empty) for the
already advertised participants, and executes their commits. The visible count does not jump:
the UI already showed those 3 + the user = 4. The remaining participants then trickle in
(1/second, see timing). In production, the order is created at publication and each
shopkeeper joins with their real account; lazy creation with simulated wallets is demo-only.

Once the real user's payment is confirmed for an offer with open slots:
- Approved timing: filling starts 6 s after the user's payment
  (3 s to reach the offer room + 3 s pause), then ONE shopkeeper joins
  per second (jitter 0.8–1.4 s). Each join emits an SSE event for the UI notification.
- For each join: take an available wallet from the pool that has NOT been used in
  this offer, fund it in USDZ for `units x precio tramo1`, execute `commit`
  on the contract (signed server-side), record the participant, and emit an SSE event.
- `units` per simulated shopkeeper: 1–2 boxes (random), default for simplicity: 1.
- Reuse: when an offer closes, its wallets become available for the
  next one (a wallet never participates twice in the same offer).
- If the pool runs out: create new wallets (generate keypairs server-side, store secrets
  in SQLite/env, fund with XLM from the funding account) and add them to the pool.
- Safety: idempotency per (offer, wallet); retries with backoff; if a commit
  fails, move on to the next slot and log the failure.

## 6. Backend (Node TS + SQLite)

Suggested tables:
- `wallets`: `id`, `public_key`, `secret_enc` (or env reference), `estado` (`libre`/`ocupada`),
  `xlm_balance`, `usdz_balance`, `creada_en`.
- `offers`: `id`, `distributor_name`, `product`, `units_per_box_texto`, `tier1_min/price_pen`,
  `tier2_min/price_pen`, `tier3_min/price_pen`, `deadline_ts`, `contract_order_id`,
  `token` (USDZ), `estado` (`abierta`/`en_cola`/`llena`/`cerrada`).
- `participants`: `id`, `offer_id`, `wallet_id`, `units`, `deposit_usdz`, `tx_hash`, `es_real` (bool:
  `true` only for the user currently browsing; pool wallets = `false`, visible only in the admin dashboard).
- `users`: `id`, `wallet_id` (passkey), `bodega_nombre`.
- `events`: `id`, `offer_id`, `tipo` (`joined`/`filled`/`closed`), `payload`, `creado_en`.

Minimum API:
- `GET  /api/offers` — catalog of open offers
- `POST /api/offers` — create a group buy (flow B; server calculates prices and closing date)
- `POST /api/offers/:id/join` — register the real user's participation (their commit goes through the contract)
- `GET  /api/offers/:id/events` — SSE for each join as the offer fills
- `GET  /api/health`

Contract integration: the backend creates the order (`create_order`) with `token=USDZ` and
tiers in USDZ; the real user commits with their passkey; pool wallets commit
server-side. The count shown in the UI comes from `participants` + on-chain state.

## 7. UI states to design

- Catalog: one card per offer (distributor, product, visible tier pricing,
  “X in · Y still needed,” closing date). Single CTA: “Join this offer.”
- Waiting room (“in queue”): slots filling live, friendly waiting messages,
  no mention of demo/simulation/test (see the immersion criterion already applied in v1).
- Success when full: same “Spot saved / Group complete” pattern.
- If the offer does not fill before closing: refund state (already supported by the contract).

## 8. Acceptance criteria (pitch script, ~2 minutes)

1. A judge signs in with a passkey and sees >=3 offers from different distributors.
2. They join a partially filled offer; payment is confirmed in <10 s.
3. Over the next ~20 s, they watch the slots fill one by one until the threshold is reached.
4. They start their own group buy from the catalog; the system sets the closing date and tiers;
   their group buy also fills automatically after payment.
5. All counts and deposits are verifiable through the contract/explorer.

## 9. Phases

- F1: backend + SQLite + USDZ + wallet pool + scheduler + SSE (flow A).
- F2: flow B (start a group buy) + product catalog.
- F3: distributor dashboard for publishing offers (replaces seeding).
- Production: disable simulation (flag), real PEN ramp, issue USDZ only against reserves.

## 10. Decisions finalized by the client

1. Scope: ONLY a simulated hackathon demo/MVP. Real production is out of scope;
   the fill engine will never run there. Required quality: polished, no shortcuts.
2. Token: USDZ (PENZ was ruled out to avoid confusion with the real currency).
3. Timing: payment -> +3 s offer room -> +3 s pause -> 1 shopkeeper/second
   with a waiting message. Total ~15 s to fill 9 slots from payment.
4. Duration/closing: set by whoever publishes the offer (the distributor in the
   marketplace; the product's standard duration for user-created group buys). That date
   is the escrow expiration date: incomplete offers are refunded; full offers settle at the final price.
5. Initial demo catalog: 3 offers from 2–3 different distributors (to avoid
   relying on just one): 1L oil (current), 3L water, and a third offer to be seeded.
6. Boxes per simulated shopkeeper (adjustable design default): random, 1–2.
7. Simulated wallets/slots: LAZY creation when the first real user joins
   (no account creation at startup). Example: an offer for 5 with “3 in” advertised
   -> the user pays (4th) -> the backend materializes the 3 advertised participants by reusing
   pool wallets -> the remaining participant joins live, bringing the total to 5.
