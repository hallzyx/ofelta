# OFELTA — Design System

> Historical design record. For current behavior, see the [documentation map](README.md).

**Product:** Group purchasing for Peruvian neighborhood shopkeepers. Several shops join a wholesale order; the price drops in tiers as more shops join (S/52 → S/46 → S/41 per case). If the minimum threshold isn’t met, everyone is automatically refunded.

**Design audience (nonnegotiable):** Shopkeepers aged 40–60 who have their hands full, read Spanish well but need large type, use Yape daily, and distrust the unfamiliar. The design exists to break this chain of risk:

> **fear → distrust → abandonment**

That’s why these terms **never** appear in the shopkeeper interface: *wallet, seed, hash, blockchain, token, claim, staking, USDC, XLM*. Everything is about **soles, orders, spots, and prices**. The technology stays behind the scenes (fingerprint-based account, shared ledger, automatic conversion); the interface speaks the language of the wholesale market.

This document is the design system. It includes no implemented screens or contracts: it’s the foundation the main agent will build on later. Files: `frontend/public/logo-ofelta.svg`, `frontend/public/logo-ofelta-icon.svg`, `frontend/src/styles/tokens.css`.

---

## 1. Brand Concept

### The Name: OFELTA

A two-layer play on words:

1. **OFERTA** — Spanish for what shopkeepers instantly recognize: a wholesale price offer.
2. **Δ (delta) = drop** — delta symbolizes change. In OFELTA, the distinctive lettering (the **L** in the final syllable and the wordmark’s **triangular A**) signals that change: the price **drops**.

Internal brand shorthand: *OFERTA + Δ for a price drop*. The name is pronounced as written in the marketplace (“ofelta” sounds like *oferta* called out at a stall), and the logo completes the visual pun without explanation.

### The Brand Mark: Prices Drop When Shops Join Forces

Three step-shaped blocks descend from left to right inside an awning-green tile, crossed by a diagonal orange arrow pointing down.

- **The steps** represent three things at once: a price ladder (each tier is lower), stacked cases of merchandise, and a market stall awning reduced to pure geometry.
- **The arrow** spells out the result: the price drops.
- **The wordless message:** Someone who has never read “OFELTA” understands at a glance that “the price goes down” — the only message the brand needs to convey from 2 meters away at a shop counter.

Brand mark rules:

- Never rotate, stretch, or add gradients, sparkles, coins, padlocks, or chains (crypto clichés are banned across the brand).
- The green tile `#146B45` is the default background. On dark photos, a tile-free version with ink-colored steps is permitted.
- Monochrome version: the entire mark in `--color-ink` on light backgrounds, or paper on dark backgrounds. The orange arrow appears only in the full-color version.
- Minimum digital size: **24 px** (favicon). Below 32 px, use only the thick steps without the arrow (simplified favicon variant, not included in this delivery).
- Minimum clear space: the height of one step on all four sides.

### Wordmark

`OFELT` + **orange A** (`--color-price #D9480F`). The triangular A evokes Δ without drawing it: the last letter represents the price drop. In monochrome, the entire word appears in one color. For print production, convert the text to paths before printing.

---

## 2. Research: Peruvian Payment App Patterns → OFELTA Adaptations

No brand is copied (neither Yape’s purples nor assets from Plin or any other digital wallet). **Interaction patterns users have already learned in everyday life** are translated into a distinctive visual language with the warmth of a marketplace.

| Pattern users already know | OFELTA adaptation |
|---|---|
| **Huge amount in the center** of the screen (in Yape, the amount takes center stage when paying or collecting money) | The **price per case** is the largest element on the detail screen (`--text-price-hero` / `--text-price`), always in soles, always with the previous price crossed out beside it: “S/41 ~~S/52~~” |
| **One huge primary button fixed at the bottom** (within thumb’s reach, no searching) | One primary action per screen, a **64 px** button fixed at the bottom (`--touch-primary`), labeled with everyday market verbs: *Save my spot*, *Confirm order* |
| **Confirmation with a large checkmark** and a jargon-free success message | Success screen = huge green checkmark + **one status line with specific details**: “Spot saved ✓ · 4 more shops needed · Closes Friday at 18:00” |
| **Clearly named contacts/businesses** with a large photo or initial | Shop and order lists always show the **shop name in large, bold type** and its initial in a colored circle; never codes or addresses |
| **Fingerprint/pattern confirmation** as a familiar, trusted gesture | Passkey confirmations (phone fingerprint or unlock pattern, with a fallback visible from the first attempt) — never typed passwords |
| **Simple statuses in everyday business terms** (“paid,” “received”) | Statuses in marketplace language: *Spot saved · X more shops needed · Group order filled · We’ll refund you on Friday* |
| **2–3 steps per task**, no deep menus | Each task = one screen, one step, one button. Everything else is back/next |

Guiding principle: **If shopkeepers have to learn something new to use OFELTA, the design has failed.** Everything new is wrapped in a familiar action (opening a WhatsApp link, touching the fingerprint sensor, reading a price in soles).

---

## 3. Final Palette

Inspiration: **market awning + notebook paper + wooden crate**, with strong contrast for reading in full sunlight at the counter. Light backgrounds by default in the shopkeeper app; never place text over photos.

| Token | Hex | Role | Verified contrast |
|---|---|---|---|
| `--color-paper` | `#FFFBF0` | Main app background | — |
| `--color-white` | `#FFFFFF` | Cards | — |
| `--color-cream` | `#FFF3DC` | Alternate background, active order | — |
| `--color-sand` | `#F3E9D2` | Subtle borders, dividers | Decorative |
| `--color-ink` | `#17251D` | Primary text | **15.40:1** on paper (AAA) |
| `--color-ink-soft` | `#3D4A42` | Secondary supporting text (≥17 px) | AA on paper for large/supporting text |
| `--color-market` | `#146B45` | Awning green: primary actions, OK, brand mark | **6.52:1** with white on top (AA) |
| `--color-market-dark` | `#0B4A2F` | Hover/pressed, wordmark | **10.32:1** with white (AAA); 9.98:1 on paper |
| `--color-market-tint` | `#DCE8DD` | Confirmed status backgrounds | With ink: AA |
| `--color-price` | `#D9480F` | Price orange: huge amount, arrow, logo A | **4.16:1** on paper → **large text only** (≥24 px or bold ≥19 px, AA-large) |
| `--color-price-dark` | `#B33E08` | Prices in regular-size text | **5.63:1** on paper (AA) |
| `--color-price-tint` | `#FFE8D6` | Price area background | With price-dark: AA |
| `--color-amber` | `#E8A317` | Wood/amber graphic accent | 7.34:1 on ink; **never use for text on light backgrounds** |
| `--color-amber-bright` | `#F28C28` | Brand mark arrow (graphic) | Decorative |
| `--color-error` | `#B42318` | Error/destructive action | **6.36:1** on paper (AA) |
| `--color-error-tint` | `#FDEAEA` | Subtle error background | With error: AA |
| `--color-warning-ink` | `#7A4A00` | Warning text (“4 more shops needed”) | **6.72:1** on warning-tint (AA) |
| `--color-warning-tint` | `#FEF3C7` | Warning background | — |
| `--color-focus` | `#B33E08` | 3 px focus ring + offset | Visible on any light background |

Usage rules: Bold text in “price” orange never goes below 19 px. Success is always awning green (not blue). Never communicate status through color alone (always use text + icon), because color alone isn’t enough in full sunlight or for people with color blindness.

---

## 4. Typography

| Use | Family | Weights | Rationale for ages 45+ |
|---|---|---|---|
| **Landing page headlines** | **Fraunces** (warm serif, 900) | 900 | The editorial voice of a market or fair: poster-style headlines. **Marketing only**; never in the shopkeeper app (an unfamiliar serif slows scanning) |
| **Shopkeeper UI + dashboard** | **Nunito** (rounded sans serif) | 400 / 600 / 700 / 800 / 900 | Large x-height, open forms, distinct `a` and `g`, correct Spanish characters and diacritics (ñ, ¡, ¿, accent marks). This is the “conversational” typeface: it feels spoken, not technical. Minimum body size **18 px** |
| **Dashboard data/codes** | **IBM Plex Mono** | 500 / 600 | Timers, order IDs, settlement amounts on the association dashboard. Never in the shopkeeper app |

Readability requirements (ages 45+, sunlight, one hand occupied):

- App body text: **18 px** (`--text-body`), line height **1.45**. Absolute minimum for supporting text: **17 px** (`--text-small`). Nothing smaller in the shopkeeper interface.
- Always use `font-variant-numeric: tabular-nums` for numbers so prices don’t “jump” when updated.
- Landing page line length: 55–70 characters. In the app: one idea per line.
- No small caps, negative tracking, or text over photos. Prices **always** appear on a solid light background.

---

## 5. Iconography

A consistent stroke, recognizable at 24 px: **2.5 px stroke, rounded corners, no fills except for the success checkmark**. Style: “Market lettering drawn with a thick line.”

| Icon | Meaning | When to use |
|---|---|---|
| Descending steps | “The price drops” | Logo, price cards, “Now down to S/46” status |
| Case of merchandise | Order/product | Order and item lists |
| Stall awning | Shop/pickup point | My shop, delivery point |
| Simple group of awnings/people | “How many shops have joined” | “4 more shops needed” progress indicator |
| Large checkmark in a green circle | “Saved/confirmed” | Success states (never use a small checkmark as the only feedback) |
| Closing time clock | “Closes Friday at 18:00” | Every deadline, always with text alongside |
| Circular return arrow | “We’ll refund you” | Refund status when the threshold isn’t met |
| Phone with fingerprint | “Confirm with your fingerprint” | Confirmation buttons (reinforces the text, never replaces it) |
| Warning triangle | “Watch out for this” | Nonblocking alerts, with warning text |

Prohibited: virtual coins, chains of blocks, generic padlocks, rockets, “AI” sparkles, or any symbol suggesting crypto speculation.

---

## 6. Voice and microcopy (plain Spanish)

Tone: **the association champion explaining things in person.** Short sentences, familiar verbs, no new words to learn. If a sentence needs explaining, rewrite it.

| Say in OFELTA | Never say |
|---|---|
| Save my spot | Confirm transaction |
| Your money is safe | Funds in escrow/wallet |
| 4 more shops needed for the S/41 price | Activation threshold not reached |
| The group order is in ✓ | Order executed on-chain |
| We’ll refund you Friday at 18:00 | Claim your refund |
| S/41 per box | 41 USDC |
| Confirm with your fingerprint | Sign the transaction |
| Not saved. Tap again — your money hasn’t moved | Network error (code) |

Rules:

1. **One button = one familiar market verb** + the consequence if applicable: “Save my spot · S/600”. The amount goes on the button or immediately above it, never hidden in the next step.
2. **Error messages blame the system, not the user:** “Not saved. Tap again, your money hasn’t moved.” Never just “invalid fingerprint” if there’s a fallback: “…try your pattern”.
3. **Every deadline includes the day and time**: “closes Friday at 18:00”, never “in 2 days”.
4. **Every amount includes the currency and unit**: “S/41 per box”, never bare numbers.
5. The association dashboard may use business terms (“settlement”, “order closed”), but still uses soles and simple verbs.

---

## 7. Nielsen’s heuristics mapped to screens

| # | Heuristic | How OFELTA applies it |
|---|---|---|
| 1 | **Visibility of system status** | B-02 always shows the status in one sentence: “Your spot is saved · 4 more shops needed · Closes Friday at 18:00”. Price drops trigger an animated alert + the text “Down to S/46” (never color alone). P-04 shows a live closing checklist |
| 2 | **Match between the system and the real world** | Wholesale market vocabulary: *spot, box, tier, join together, pickup*. Amounts in soles prefixed with “S/”. Dates include the day of the week |
| 3 | **User control and freedom** | Before closing: “Exit without saving” is visible on B-03 and “Give up my spot” on B-05, with a simple confirmation. No irreversible action without a review screen |
| 4 | **Consistency and standards** | The primary button is always at the bottom, in the same place, the same green and the same height (64 px) throughout the app. Users always confirm by fingerprint/pattern. The order card always follows the same structure (product → oversized price → X more needed → closing time) |
| 5 | **Error prevention** | Before confirmation, B-03 displays the shop name, product, quantity and total amount in one line (“Bodega Quispe · 3 boxes of oil · S/123”). The confirm button is disabled during submission (to prevent double taps) |
| 6 | **Recognition rather than recall** | B-01/B-05 list orders with the name in large type and the status; shopkeepers **choose** their shop from a list with each initial in a circle, never typing in their account details. One tap to “Repeat last week’s order” (B-05) |
| 7 | **Flexibility and efficiency of use** | Association dashboard: keyboard shortcuts and export on P-06. Shopkeeper: “Same as last week” button after the first order. The champion can preload the area’s order (P-02) so the shopkeeper only needs to confirm |
| 8 | **Aesthetic and minimalist design** | One primary action per screen. The detail screen (B-02) contains at most: product, oversized price, X more needed, closing date, button. Nothing else competes for attention |
| 9 | **Help users recognize and recover from errors** | Messages blame the system + give a concrete next step (see §6). Fingerprint failure → offer the pattern immediately, not after a generic error. Offline → “It’s saved on your phone and will be sent automatically when the signal returns” (explicitly identified as a local draft) |
| 10 | **Help and documentation** | B-07 “Talk to your champion” (button opens WhatsApp) + 3 lines of help built into B-02 (“How does the price drop? Shops join → the price tier drops → the order closes Friday”). No manuals |

---

## 8. Information architecture and screen map

Three interfaces with a single visual language. The shopkeeper app sets the standard for readability; the dashboard can be denser (expert user, desktop).

### Public landing page (L) — persuade without asking for anything

| ID | Screen | Purpose |
|---|---|---|
| L-01 | Hero | “Together we buy for less” + live example: price drops S/52→S/46→S/41 as shops join (animated demo) + “I want to join” CTA |
| L-02 | How it works | 3 steps with icons: *Join together → The price drops → Pick up your goods* |
| L-03 | For shopkeepers and street vendors | The problem in their own words: “buying a little at a time costs more” |
| L-04 | Your money is safe | Security in plain language: where the money is held, when it’s returned, the exact date if the group order falls through |
| L-05 | For associations and distributors | Dashboard, volume-based pricing tiers, guaranteed advance payment |
| L-06 | Questions people are afraid to ask | Honest FAQ: “What if we don’t reach the target?” “Do I need to know about technology?” “What if I lose my phone?” |
| L-07 | Sign-up | Just two options: the champion’s WhatsApp link or a minimal form (shop name + mobile number) |

### Shopkeeper app (B) — one step per screen

| ID | Screen | Essential content |
|---|---|---|
| B-01 | Home | Orders open today in your area (maximum featured: 1 order with an oversized price), access to “My orders” |
| B-02 | Order details | Product, oversized current price with the previous price struck through, “4 more shops needed” bar, closing date, *Save my spot* button |
| B-03 | Confirm | Review: shop, product, quantity, total in soles in large type. *Yes, save my spot* button + “Exit without saving” |
| B-04 | Spot saved | Oversized check mark + full status message (spot ✓, X more needed, closes Friday at 18:00) |
| B-05 | My orders | Active orders and history: status in plain language, “Repeat last week’s order”, “Give up my spot” before closing |
| B-06 | Order updates | Price changes (“Down to S/46”), upcoming deadline, outcome (the group order is in / we’ll refund you Friday) — in the app, without relying on users to read notifications |
| B-07 | Help | “Talk to your champion” (WhatsApp), 3 lines of help, what to do if the fingerprint reader fails |
| B-08 | My shop | Business name, my number, pickup point. **No** wallet or key settings: nothing technical to configure |

### Association/distributor dashboard (P) — desktop, expert user

| ID | Screen | Essential content |
|---|---|---|
| P-01 | Overview | Open/closed orders, participating shops, amount collected, threshold alerts |
| P-02 | Create order | Product, pricing tiers, minimum threshold, closing date/time, delivery point |
| P-03 | Participants | Participating shops and amounts (dense table allowed, ≥16 px), payment status for each spot |
| P-04 | Close order | Checklist: threshold reached ✓/✗, total payable, action button with confirmation that the details have been reviewed |
| P-05 | Delivery and pickup | Delivery confirmation for each shop (scan/confirmation at the pickup point) |
| P-06 | Reports | Settlements, refunds issued, export (CSV) for accounting |
| P-07 | Local shops | Sign-up by invitation (link/QR code for the champion), minimal details, shop removal |

---

## 9. Empty / error / success states

| State | Where | Copy + visual |
|---|---|---|
| **Empty** (no orders today, B-01) | Home with no orders | Box-and-awning icon + “There’s no order in your area today.” + “Let me know when there’s one” button (only action). No decorative illustrations |
| **Empty** (no orders on dashboard, P-01) | Dashboard with no data | “There are no orders in this area yet.” + *Create the first order* button |
| **Loading** | B-02, P-03 | Skeleton with sand-colored blocks (never a spinner alone, never a blank screen); the previous price stays visible and never flashes to zero |
| **Connection error** (B-03/B-04) | Saving a spot | “Not saved. Your money hasn’t moved.” + *Try again* button + note “if the signal returns, your order stays saved on your phone” |
| **Fingerprint not recognized** | B-03 confirmations | Immediate message on the button: “We couldn’t read your fingerprint. Try your pattern” (both options always visible) |
| **Success** (spot saved, B-04) | Confirmation | Oversized green check mark + full status message in 18 px: “Spot saved ✓ · 4 more shops needed · Closes Friday at 18:00 · We’ll let you know here” |
| **Success** (group order secured, B-06) | Closing with threshold met | Large check mark + “The group order is in. Pick up your goods on Monday at the association’s pickup point.” No emojis in the production UI |
| **Refund** (threshold not reached, B-06) | Closing without meeting threshold | “We didn’t reach 30 shops. We’ll refund you S/600 on **Friday at 18:00**.” Always state the date and amount explicitly; use the interim status “Refund on the way” if applicable |
| **Dashboard error** (P-04) | Closing an order | Message with the cause and a way forward: “3 more shops needed to reach the threshold. You can wait until closing or extend the deadline.” |

General rule: **no state is communicated by color alone** or by motion alone; always include text in familiar market language.

---

## 10. Accessibility Rules (Mandatory)

- **Touch:** all targets ≥ **48 × 48 px**, spacing between targets ≥ **12 px**. Primary button: **64 px** tall, full column width, within thumb reach (bottom). Order/contact rows: ≥ 56 px.
- **Text:** shopkeeper app ≥ **17 px** at all times (18 px body text), line height 1.45. Landing page: 18 px body text; 16 px for legal text only.
- **Contrast:** minimum AA for all text (table §3). Use orange `#D9480F` for large price text only; use `#B33E08` for normal text. Visible focus: **3 px** `#B33E08` outline with a 3 px offset, never a background change alone.
- **Sunlight at the counter:** solid light backgrounds by default; no text over photos or the hero awning image except on the landing page (and there, only a large Fraunces headline over a verified dark overlay).
- **One hand occupied:** the primary action must always be within thumb reach (bottom); progress and errors at the top in large text. No hidden mandatory gestures (never make “Swipe to confirm” the only option: always provide a button).
- **Never rely on color alone:** show statuses with an icon + text; indicate a price drop with an arrow and “Dropped to…” text, not just a color change.
- **Motion:** respect `prefers-reduced-motion` (tokens override motion duration to 0 ms). The price-drop animation is informative, not decorative: if disabled, the text “Dropped to S/46” remains visible.
- **Screen readers:** every icon must have functional alt text; announce the success checkmark with its full status message, not as “image.”
- **Browser zoom up to 200%** without losing access to the primary button (fixed bottom bar with safe `padding-bottom`).

---

## 11. Starter Components (Derived from the Patterns in §2)

Specifications for implementers only; these components are not built as part of this deliverable.

- **Giant price:** amount in `--text-price-hero`, tabular numerals, `--color-price` if ≥24 px, with the previous price struck through in `--color-ink-soft`.
- **“X more shops needed” bar:** progress segmented by shop (dots, not a thin bar): each dot = one shop; text always visible.
- **Bottom primary button:** 64 px, `--color-market` background, white 20 px text at weight 800, `--shadow-primary` shadow (sinks 3 px when pressed).
- **Success checkmark:** 96 px green circle with a thick white checkmark + status message below, no immediate close button (the user reads, then moves on).
- **Shop card:** initial in a `--color-market-tint` circle, 20 px name at weight 800, 17 px area subtitle.
- **Amber alert:** `--color-warning-tint` background, `--color-warning-ink` text, triangle icon — reserved for “Only a few more shops needed / Closing soon.”

---

*OFELTA — design system v1. Color palette, typography, and tokens in `frontend/src/styles/tokens.css`; brand mark and logo in `frontend/public/`.*
