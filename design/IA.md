# OFELTA — Information Architecture

> Historical design record. For current behavior, see the [documentation map](../docs/README.md).

Three interfaces, one language. The landing page tells a story in 5 acts; the shopkeeper app handles one step per screen; the dashboard (specified, **not built**) manages the order. Each screen’s cognitive budget is an implementation contract: if a new screen exceeds its budget, don’t add the element—split the screen.

## 1. Landing Page Map (5 Acts + Closing)

| Act | ID | Exact headline | Explanatory illustration | One idea |
|---|---|---|---|---|
| Hero | L-01 | “TOGETHER, THE PRICE DROPS. ALONE, IT DOESN’T.” | `hero-ofelta.svg` (staircase of price tags) | Joining forces lowers the price |
| Problem | L-02 | “BUY A LITTLE AT A TIME, PAY TOO MUCH.” | S/52 price tag marked “BUYING ALONE” | Buying alone is expensive |
| How it works | L-03 | “YOU TEAM UP. THE PRICE DROPS. YOU PICK UP.” | `mecanismo-ofelta.svg` (3 panels + refund) | The full cycle, no reading required |
| Your money | L-04 | “YOUR MONEY STAYS PUT UNTIL ENOUGH SHOPS JOIN.” | `plata-guardada.svg` | Money held for safekeeping, with a refund date |
| Pickup | L-05 | “MONDAY, YOUR BOX IS READY.” | `recojo-ofelta.svg` | The goods arrive at your pickup point |
| Distributor | L-06 | “YOUR TRUCK LEAVES FULL. YOUR PAYMENT IS SECURE.” | — (dark backdrop, monospaced labels) | Volume without bad debt from credit sales |
| Questions | L-07 | “WHAT EVERYONE ASKS.” | — | Concerns addressed with dates and amounts |
| Closing | L-08 | “TOMORROW, THE PRICE DROPS AGAIN.” | Bunting + field | Come back tomorrow to today’s order |

Navigation (header over field): HOW THE PRICE DROPS · YOUR MONEY · PICKUP · QUESTIONS + amber “Save my spot” CTA. On mobile at <860 px, the links disappear, leaving the logo + CTA (verified in a screenshot).

## 2. Shopkeeper App (Currently Implemented in `App.tsx`)

A linear flow with 4 visible steps; no tabs or menu. Use the primary button to advance and “Exit without saving” / “View order” to go back.

| Step | Screen | Visible elements (max.) | Single primary action | Verifiable acceptance criteria |
|---|---|---|---|---|
| 1 | Your shop: name + account creation (fingerprint or PC demo) | 6 (title, label, input, button, fingerprint/pattern note, demo button) | “Create my account with my fingerprint” 64 px | Input ≥64 px tall, text ≥18 px; step 2 cannot confirm without an account |
| 2 | Open order: oversized price, dots, tiers, quantity | 9 (label, price, dots, status, closing time, 3 tiers, stepper+total, primary button) | “Save my spot” 64 px | Price in soles with tabular figures ≥48 px; “N more needed” always shown as text; 64×64 stepper with aria-label |
| 3 | Confirm: review details | 5 (shop+product, amount today, refund note, primary button, ghost button) | “Yes, save my spot” / “Confirm with your fingerprint” | Amount and outcome (what gets refunded and when) visible **before** the final tap |
| 4 | Spot saved | 3 (96 px check mark, status sentence, ghost back button) | “View order” (ghost) | Complete sentence with the number of shops participating + closing date; `aria-live` announces success |

**App-wide budgets:** 1 primary action per screen · tap targets ≥48 px (primary 64 px) · text always ≥17 px · maximum 5 font sizes per screen · zero technical terms in the UI (wallet/hash/USDC prohibited).

## 3. Association/Distributor Dashboard (Specified, NOT Built)

| ID | Screen | Purpose | Budget |
|---|---|---|---|
| P-01 | Overview | Open/closed orders + threshold alerts | 1 table, ≤8 rows visible without scrolling |
| P-02 | Create order | Product, tiers, threshold, closing time, delivery point | Form in 1 view; review details before confirming, as in B-03 |
| P-03 | Participants | Who contributed how much (amounts in soles) | Dense table allowed; ≥16 px |
| P-04 | Close order | Threshold→payment checklist, execution with double confirmation | Execution requires a review of the details (total + destination) |
| P-05 | Delivery/pickup | Confirmation by shop | Button per row ≥48 px |
| P-06 | Reports | Settlements and refunds, CSV export | No primary actions: view/download only |
| P-07 | Local shops | Sign-up by invitation (champion’s link/QR code) | Sign-up = name + mobile number + invitation; nothing technical |

## 4. Key Flows

**Save a spot (happy path):** B-01 hero/landing page CTA → B-02 details with live price → tap **Save my spot** → B-03 review details → fingerprint/pattern → B-04 spot saved with a status sentence. If the price drops later, B-06 sends an in-app notification: “The price dropped to S/46.”

**Refund if too few shops join (always-visible branch):** At closing (date/time shown on B-02 from the outset), if the count < threshold, the money is refunded automatically. B-06 announces the **exact amount and date** (“We’ll refund S/600 on Friday at 18:00”), and B-05 (“My orders”) shows the status “Refunded” in plain language. This branch also appears in the landing page diagram (bottom strip of `mecanismo-ofelta.svg`), not just in the FAQ.

**Account recovery (stated, no flow):** The FAQ promises that “your champion can help you recover your account.” There is currently **no recovery screen**: this is open item IA-03 in HANDOFF. Minimum interim specification: the champion reissues the invitation to the new device, and the new fingerprint is registered without affecting the spot reservation history (which lives in the order, not on the phone).

**Invite a shop (champion):** P-07 generates a link/QR code → the shopkeeper opens it on her phone → step 1 with in-person help the first time. The link is the distribution channel; there’s no app store.
