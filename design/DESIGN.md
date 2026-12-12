# OFELTA — Brand Book v3

> Historical design record. For current behavior, see the [documentation map](../docs/README.md).

> **Together, the price drops. Alone, it doesn’t.** A design system for group buying by Peruvian neighborhood shopkeepers: several shops join a wholesale order, the price drops in steps (S/52 → S/46 → S/41 per case), and if the threshold isn’t met, the money comes back automatically.
>
> Canonical sources in this folder: `tokens.css` (variables), `components.css` (`of-*` classes), `contrast.cjs` (computed contrast ratios — never claim a ratio without running it), `preview.html` (living guide), `IA.md`, `PERSONAS.md`, `AUDIT.md`, `HANDOFF.md`. The current app (`frontend/src/`) still uses `tokens.css` + `tokens-v2.css` from v1/v2; this folder is the proposed source for replacing them without breaking the app (see §11 and HANDOFF).

---

## 1. Concept

### The story behind the name

**OFELTA = OFERTA + Δ.** “Oferta” (deal) is a word shopkeepers recognize instantly. The distinctive lettering — the **L** and the **triangular A** in the wordmark — represents Δ (delta): the symbol for *change*, always **downward** here. OFELTA sounds just as it reads at a market stall: a deal called out at 4 a.m.

### The predawn price staircase

The visual system draws on the real moment at the heart of the product: buying wholesale before dawn. Everything flows from there:

- **Price tags** (cardboard with an eyelet, an ink shadow, a slight poster-like tilt) are the recurring graphic element: they explain the price steps in the hero, display the giant price in the app, and show amounts on the dashboard.
- **The scalloped awning trim** (semicircles) divides the backdrops and forms the edge of the brand mark.
- **Cases** represent quantity, merchandise, and pickup; never use coin icons.
- **The dotted path** traces the line of shops joining until the order closes.

The guiding principle in one sentence: **“The illustration explains; the text just names.”** If a section needs a paragraph to make sense, the drawing is wrong.

### Personality

| We are | We are not |
|---|---|
| The association champion who explains things calmly, in person | A cold fintech company that talks about “transactions” |
| A market price, written in soles on cardboard | Crypto neon, padlocks, floating coins |
| Brief: a poster headline + one line | Help manuals, paragraphs competing with the drawing |
| Bold ink and hard edges (legible in full sunlight) | Gradients, glassmorphism, generic soft shadows |
| Trustworthy because of what we show (amount, date, status) | “Trust us” with no facts in sight |

### Voice rules

1. Use everyday Peruvian market Spanish, free of jargon. Familiar verbs: *save, join, drop, pick up, give back*.
2. A short headline with attitude (max. 6 words on the landing page) + one supporting line spanning no more than 2 lines of text. Nothing else.
3. Show every amount in **soles with S/** and a unit (“per case”). Include the day and time with every date (“Friday at 18:00”).
4. Error messages blame the system, never the user, and always offer a next step.
5. The association dashboard can use “settlement/closing” but sticks to soles and simple verbs. The shopkeeper app uses no infrastructure terminology whatsoever.

### Core vocabulary

| Say in OFELTA | Meaning | Never say |
|---|---|---|
| **Spot** | My place in the order (reserved quantity) | Smart contract slot, position |
| **Join forces / bring the order together** | Reach the threshold that lowers the price | Activate the order, threshold |
| **Price step** | Price level (S/52 → S/46 → S/41) | Tier, dynamic price level |
| **Save my spot** | Confirmation CTA | Confirm transaction |
| **Your money is set aside** | Funds reserved for the order | Wallet/escrow deposit |
| **You’ll get your money back Friday at 18:00** | Refund when the threshold isn’t met | Claim your refund/claim |
| **The wholesaler / the distributor** | Whoever fulfills the order | Counterparty, on-chain supplier |
| **The champion** | Association member who helps in person | Admin, support |
| **Always in soles** | Every visible amount in PEN | USDC/XLM on shopkeeper-facing screens |

**Sample microcopy by state** (identical in preview and production):

| State | Exact wording |
|---|---|
| No account | “First, create your account with your fingerprint” (button) · “No passwords or strange codes. If your fingerprint won’t scan, use your phone’s unlock pattern.” |
| Spot saved | “Spot saved ✓ · 15 shops joined · 5 more to reach S/41 · Closes Friday at 18:00” |
| Price dropped | “Down to S/46 — the 10th shop joined” |
| Order came together | “We did it! Final price S/41 · Pick up Monday at your association’s pickup point” |
| Order fell short | “We didn’t reach 30 shops. We’ll give you back S/600 on Friday at 18:00.” |
| Error saving | “Couldn’t save. Tap again — your money hasn’t moved.” |
| Offline | “Saved on your phone. It’ll send automatically when you have a signal again.” *(specified; see §11, not yet implemented)* |

---

## 2. Logo

**Brand mark v2** (see `../frontend/public/logo-ofelta-icon-v2.svg`, 64×64): green tile `#0A5C36`, corner radius 14; cream scalloped awning trim (band + 4 semicircles, r=5.5); hanging from it are **three tags** with eyelets, rotated −6°/+2°/+7°, each **lower and smaller** than the last; the final tag is amber `#FFC53D` (the final price). No text: at 24 px it reads as “a stall with falling prices,” not a bar chart.

**Wordmark v2** (see `logo-ofelta-v2.svg`, 360×96): brand mark + “OFELTA” in Anton, tracking 1.5, with the **final A in `#E4572E`** (triangular like Δ). On a green field, use `logo-ofelta-alt.svg` (420×120: cream wordmark `#FFF6E3`, amber A `#FFC53D`, reversed brand mark on a paper-colored tile).

| Variant | File | When to use |
|---|---|---|
| Primary on light | `logo-ofelta-v2.svg` | Light header, light footer, documents |
| Field (hero/dark) | `logo-ofelta-alt.svg` | Header and footer on `--color-field` |
| Brand mark only | `logo-ofelta-icon-v2.svg` | Favicon, app-head (40 px), WhatsApp avatar, small stamp |

- **Clear space:** one tag height (≈20 units of the 64-unit viewBox) on all four sides.
- **Minimum sizes:** brand mark 24 px (favicon); full lockup 96 px wide. At lockup widths <32 px, use the brand mark alone.
- **Prohibited backgrounds and treatments:** photos with people/movement behind the wordmark; gradients; off-brand blue/magenta; rotating the lockup (the tags already have their own −6°/+7° tilt: that’s the only movement allowed).
- **Monochrome (specified, file pending):** brand mark + wordmark in a single color (ink on light, paper on dark) for single-color printing. Listed as pending in HANDOFF — the SVG doesn’t exist yet.
- **Text→paths:** before printing, convert the wordmark’s `<text>` to paths (currently relies on Anton/Arial Black being installed).

---

## 3. Color

### Why these colors

Green is the **awning** and the predawn field; paper `#FFF6E3` is the **cardboard price tag**; amber is the **final tag**; burnt orange marks the crossed-out/falling price. No electric blue, off-brand “blaze” orange, or magenta: three distinct brand families (field green, paper/ink, amber-orange for prices).

### Semantic color families by order state (new in v3)

Color never stands alone: each state = tinted background + text in the family’s ink color + glyph/text.

| State | Background token | Text token | Usage |
|---|---|---|---|
| Saved (spot taken) | `--state-saved-bg` `#DCE8DD` | `--state-saved-ink` `#0B4A2F` (8.17:1 AAA) | “✓ Spot saved” chip, “on” dot |
| In progress (more shops needed) | `--state-progress-bg` `#FEF3C7` | `--state-progress-ink` `#7A4A00` (6.72:1 AA) | “4 more shops needed,” closing-soon notice |
| Order came together (threshold reached) | `--state-done-bg` `#0A5C36` | `--state-done-ink` `#FFF6E3` (7.53:1 AAA) | Stamp/final status on field; light alternative: ink on `#DCE8DD` (12.61:1) |
| Refunded (order fell short) | `--state-refund-bg` `#FFE3D3` | `--state-refund-ink` `#B33E08` (4.76:1 AA) | “We’ll give you your money back Friday at 18:00” |
| Failed / error | `--state-failed-bg` `#FDECEA` | `--state-failed-ink` `#B42318` (6.12:1 AA) | Alerts, retries |

### Contrast (computed with `contrast.cjs`, not declared)

Run `node design/contrast.cjs` to regenerate. Verified output — **30 of 31 pairs meet AA or better**; the sole FAIL is intentional and included for documentation:

| Pair | Ratio | Level |
|---|---|---|
| ink `#17251D` / paper `#FFF6E3` | 14.82:1 | AAA |
| ink / white | 15.92:1 | AAA |
| ink-soft `#3D4A42` / paper | 8.66:1 | AAA |
| ink / cream `#FFEFC9` | 13.98:1 | AAA |
| market-dark `#0B4A2F` / paper | 9.60:1 | AAA |
| market `#146B45` / paper | 6.07:1 | AA |
| price-dark `#B33E08` / paper · / white | 5.41:1 · 5.82:1 | AA |
| price `#E4572E` / paper · / white | 3.43:1 · 3.68:1 | AA only at ≥24 px |
| white / market · / market-dark | 6.52:1 · 10.32:1 | AA · AAA |
| ink / amber `#FFC53D` | 10.09:1 | AAA |
| paper / field `#0A5C36` · / field-deep `#084C2C` | 7.53:1 · 9.39:1 | AAA |
| amber / field | 5.12:1 | AA |
| **price `#E4572E` / field** | **2.20:1** | **FAIL — prohibited for text on green** |
| saved / in progress / order came together / refunded | 8.17 / 6.72 / 7.53 / 4.76:1 | AAA / AA / AAA / AA |
| error / paper · / white | 6.12:1 · 6.57:1 | AA |
| focus `#B33E08` / paper | 5.41:1 | AA |

Rule of thumb: on a green field, use **paper or amber** for text; burnt orange belongs only on light backgrounds and at price-display sizes.

---

## 4. Typography

Google Fonts: `Anton` · `Nunito 400;600;700;800;900` · `IBM Plex Mono 500;600;700`.

| Role | Typeface / weight | Size | Tracking / leading | Rationale |
|---|---|---|---|---|
| Landing page display | Anton 400 (only weight) | `clamp(54px, 8.5vw, 124px)` | tracking 0.005 em, lh 0.98, ALL CAPS | Hand-painted market sign: condensed, poster-like. Bricolage was considered and rejected: it was the default in all three references and made them feel like a family of templates; its “tech” character also clashes with the market setting |
| Landing page H2 | Anton | `clamp(38px, 4.6vw, 68px)` | lh 1.02 | Same system, one step down |
| App headline | Nunito 900 | 32 px (`--text-h1`); actual `.app-title`: 28 px | lh approx. 1.15 | The app doesn’t use Anton: shopkeepers scan, not read posters |
| App hero price | Nunito 900 tabular | 56 px (`--text-price-hero`) | lh 1.05 | The amount takes priority; tabular figures keep it steady as it changes |
| Landing page demo price | Nunito 900 tabular | `clamp(48px, 6vw, 72px)` | — | Same role, billboard scale |
| App body | Nunito 400/600 | **18 px** (`--text-body`), minimum 17 px | lh 1.45 | Readable in full sunlight for ages 45+; never smaller in the shopkeeper interface |
| Labels/stamps | IBM Plex Mono 600/700 | 15 px (`--text-label`), 14 px on small stamps | tracking 0.14 em, ALL CAPS | The voice of a ticket or checkout stamp: technical but used sparingly, always paired with plain language |
| Dashboard (desktop) | Nunito + Mono | body 18, tables 16 (`--text-panel-small`) | lh 1.45 | Expert users; higher density is acceptable only here |

**Typography budget per screen (app):** no more than **5 sizes** visible (label 17, body 18, status 20, price 56, headline 28/32). If a new screen needs a sixth size, review the screen first rather than adding the size. (The landing page has no such cap: its design system is for a poster, not a tool.)

---

## 5. Layout and Grid

### Landing Page (Desktop-First Composition, Mobile-First Reading Order)

- Container: `--container: 1180px`, gutter `clamp(20px, 6vw, 96px)`. On desktop, content **bleeds to the gutter edges** rather than floating in the center: the hero background runs edge to edge, and the illustration touches the right edge.
- Desktop hero (≥1024 px): **6fr / 6fr** grid, `min-height: calc(100svh - 76px)` (76 px = v2 header height), padding-top 48 px. Headline measured at 122.4 px in a 1440 px viewport.
- Mobile hero (<1024 px): single column; H1 minimum 54 px; stacked, full-width CTAs; illustration below at 100% (measured at 373 px in a 390 px viewport).
- Sections: `--section-pad-y: clamp(72px, 10vw, 140px)` vertically, one idea per viewport. Scalloped divider `.ofelta-scallop` (24 px high, 48 px pattern) between backdrops.
- System breakpoints: **640** (small stamp, footer), **860/880** (nav and grids), **900** (split layouts), **1024** (2-column hero and 2-column app layout).

### Shopkeeper App

- Mobile: single column `--app-max-width: 480px`, padding-x 20 px (measured: `scrollWidth` 402 px in a 390 px viewport — **12 px horizontal overflow**, AUDIT finding F-04).
- Desktop (≥1024 px): the column expands to **1120 px across 2 columns** (`1fr` main + `380px` sticky sidebar `top:24px`, gap 32 px) — fix already integrated and verified in screenshot `app-desktop-1440.png`.
- One primary action per screen, always full-width at the bottom on mobile; on desktop, it sits at the end of its step card (not floating).

---

## 6. Motion

Principles (with token values, not adjectives):

1. **The tag drops; everything else stays put.** The only meaningful motion: when the price tier changes, the price tag settles with `--motion-tag-settle` (240 ms, `cubic-bezier(.2,.9,.25,1.2)` — the slight bounce of a falling cardboard tag). The “X more needed” count animates over 600 ms (`--dur-count`).
2. **The stamp lands:** scale .92→1 + rotation −10°→−6° over 240 ms with `--ease-settle`. No repeated bouncing (once per state).
3. **Pending moves; failed stays still:** during “Saving…”, only the button changes text and drops to .55 opacity; the error appears without motion, with an alert border. Nothing flashes.
4. **Fixed durations:** press 120 ms (`--dur-press`) · panel/sheet 220 ms (`--dur-panel`) · tag-settle 240 ms · count 600 ms. No new durations without a token.
5. **Reduced motion takes precedence:** with `prefers-reduced-motion`, all tokens are set to 0 ms (rule in `tokens.css`), and the final state is spelled out (“Price dropped to S/46”). The current landing page does **not** animate the path being drawn (specified, not built: §11).

---

## 7. Signature Moments

1. **Hero — the staircase draws itself (specified, partially implemented today):** the three tags settle in sequence 52→46→41 with their ink shadows as the counter ticks down; the “GROUP COMPLETE” stamp lands on the last one. In production today, the SVG tags are static, and the animation runs in the price widget (2,400 ms interval per shop, “+1 shop” button). The full version (the path drawing itself) is listed as pending in HANDOFF.
2. **Spot reserved:** 96 px green check + a complete status message readable at a glance (20 px/900). No confetti, no sound: the message is the moment.
3. **The refund comes with a date:** “We’ll refund S/600 on Friday at 18:00” — the product’s most important trust-building moment, with the amount and day, never “refund processed.”

---

## 8. Screen Specifications

### Landing Page (L-01…L-08): see `IA.md` §2 for the full map and `frontend/src/LandingV2.tsx` for the current implementation. Exact headlines: H1 “TOGETHER, THE PRICE DROPS. ALONE, IT DOESN’T.” · S2 “BUY A LITTLE AT A TIME, PAY TOO MUCH.” · S3 “TEAM UP. THE PRICE DROPS. PICK UP.” · S4 “YOUR MONEY STAYS PUT UNTIL THE GROUP IS COMPLETE.” · S5 “MONDAY, YOUR CASE IS READY.” · S6 “YOUR TRUCK LEAVES FULL. YOUR PAYMENT IS SECURE.” · S8 “TOMORROW, THE PRICE DROPS AGAIN.”

### Shopkeeper App (Steps Currently Implemented)

| Step | Screen | Single primary action | Readable status |
|---|---|---|---|
| 1 | Your shop (name + fingerprint account or demo) | 64 px “Create my account with my fingerprint” | “No account yet” / “Fingerprint account ✓” |
| 2 | Open order | 64 px “Reserve my spot” | Oversized price + “5 more needed for the best price” |
| 3 | Confirm (review details) | 64 px “Yes, reserve my spot” / “Confirm with your fingerprint” | Amount to set aside today + refund if the price drops/the group doesn’t fill |
| 4 | Spot reserved | Ghost “View order” | 96 px check + complete status message |

### Association/Distributor Dashboard

Specified in `IA.md` (P-01…P-07). **Not built**: the current app has no dashboard UI; the only trace is the technical demo panel (contract, order source, exchange rate), a developer interface, not part of the dashboard.

---

## 9. Accessibility (Status Checklist)

- [x] AA contrast or better verified by script for every text color pairing in use (`design/contrast.cjs`, 30/31; the FAIL is a documented, prohibited pairing).
- [x] Visible 3 px focus indicator (`--color-focus`) + 3 px offset on buttons, links, inputs, and `summary` (global rule in `app.css` + `.of-*:focus-visible` in components.css).
- [x] Targets ≥48 px; primary action 64 px; stepper 64×64 px with `aria-label` (“Remove/Add one case”).
- [x] Status never conveyed by color alone: text + glyph on chips, dots paired with a message, struck-through price + new price.
- [x] `aria-live="polite"` on the price widget, completion step, and activity log; errors use `role="alert"`.
- [x] `prefers-reduced-motion`: tokens set to 0 ms (specified in tokens v1/v2/v3; the current landing page has no drawing animations to disable).
- [ ] **Flagged as pending in AUDIT:** FAQ `summary` is 40 px high (< 48 px minimum) — increase to 48 px.
- [ ] **Pending:** hands-on testing with a screen reader (NVDA/VoiceOver) and 200% zoom in the app; currently only a statement of support.
- [ ] **Pending:** accessible name for the mobile hero illustration when the stamp obscures it (the current `alt` describes the full scene, which is not entirely visible at 390 px).

---

## 10. Illustrations (A System, Not Standalone Assets)

| File | viewBox | Expected background | Cropping rule |
|---|---|---|---|
| `illustrations/hero-ofelta.svg` | 1200×640 | `--color-field` (cream strokes) | **Do not crop** the S/52→S/41 tags or the sun; on mobile, scale the entire illustration (never use `slice` to cut off the shopkeeper on the right, AUDIT finding F-02) |
| `illustrations/mecanismo-ofelta.svg` | 1200×560 | paper/white | Do not crop the bottom refund strip: it carries half the message |
| `illustrations/plata-guardada.svg` | 480×360 | cream/white | Spot illustration ≥320 px on the page; text must never cover the clock-padlock |
| `illustrations/recojo-ofelta.svg` | 480×360 | paper/white | Never crop the green check: it says “yes, it’s yours” |

Strokes: `#17251D` ink, 6–7 px at these scales, flat fills from the v2 palette, no gradients. Text inside the SVG: only prices (“S/52”) and 1-2-3 numbering in Anton; no phrases.

---

## 11. Specified but Not Yet Built (An Honest Accounting)

- **Association/distributor dashboard (P-01…P-07):** specified in IA.md, no UI. Today, the “association” exists only in the landing page copy.
- **Hero path animation** (path drawn progressively, tags dropping): specified in §7; the current hero is a static SVG + a widget running on a timer.
- **Monochrome logo** and **OG/share images**: files pending (see §2).
- **App dark mode:** absent by design (the shopkeeper interface is always light because of sunlight at the counter). The landing page’s dark sections are backdrops, not a theme.
- **Account recovery** (“I lost my phone” flow): addressed in the FAQ in prose (“your champion can help you”), **no screen or flow** implemented.
- **True offline support:** the microcopy “It’s saved on your phone” appears in the specs; the current app has no offline queue (network errors trigger an alert and require a manual retry).
- **In-product glossary** (Genomap-style “What is…?”): none; help currently consists of the specified B-07 + a footnote in step 1.
- **Screenshots of the dashboard and actual app error states:** the screenshots in `design/screenshots/` cover the landing page hero/mechanism and the initial app screen; there are no live screenshots of the confirmation/completion/error states (see AUDIT).

*OFELTA v3 — the staircase at dawn: an awning, cases coming together, and price tags dropping. The illustration explains; the text simply names.*
