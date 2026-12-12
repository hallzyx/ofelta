# OFELTA — App State Audit (Iteration 8)

> Historical design record. For current behavior, see the [documentation map](../docs/README.md).

Visual audit of the live app (`http://127.0.0.1:5173`, Vite) against the v3 system (`design/tokens.css`, `design/components.css`, Nielsen, microcopy). Nielsen severity: 0 no issue · 1 cosmetic · 2 minor · 3 major · 4 catastrophe. Each finding includes the exact fix for the lead agent (selector/class, value, or literal string).

## Methodology and Evidence

- **Environment:** User’s Brave browser, local Vite dev server. Viewports: **1440×900** and **390×844**.
- **States captured without submitting transactions:** *No account* (cleared demo localStorage + reload → “Create my account with my fingerprint”), *open order* and *confirm with readback* (demo auth seeded only with `localStorage.ofelta_demo_ready=1` + `ofelta_bodega`, without funding the account and **without tapping “Yes, save my spot”**), and the *empty* My Orders state (visible in all app screenshots).
- **States not captured and why:** *Done/spot saved* requires an on-chain commit — none was executed during this audit. Capture remains pending until the lead agent runs their own demo. *Registration error* requires triggering WebAuthn (OS prompt) or funding the demo account (Friendbot transaction). Neither was triggered; the copy was audited in the code (`doRegisterPasskey` catch in `App.tsx`).
- Screenshots in `design/screenshots/`: `app-sin-cuenta-390.png`, `app-pedido-1440.png`, `app-confirmar-1440.png`, `app-confirmar-390.png`, `landing-mobile-390-vcurrent.png`.
- DOM measurements: Confirm primary button = exactly **64 px** on mobile; `scrollWidth` 375 < 390 (no horizontal overflow at present); FAQ `summary` = **48 px** (finding F-07 from the previous audit is already fixed in production).

## Findings

### A-01 · Readback amounts don’t add up — Sev. 3

- **Evidence:** `app-confirmar-390.png` / `app-confirmar-1440.png`. The readback says: *“S/105.84 set aside today · If the price drops to S/42, you’ll get S/23 back…”*. But 2 boxes at S/42 = S/84, and 105.84 − 84 = **21.84**, not 23. The amounts use different rounding rules (`solesExact` for the deposit, whole-number `soles` for the price and refund), so the figures shown to the user don’t add up. A shopkeeper who does the math instantly will see this as a mistake or deception (Nielsen #2/#5, error prevention).
- **Exact fix (in `App.tsx`, `.readback` block):** Use `solesExact()` for all three readback amounts so the resulting string literally reads: *“If the price drops to S/41,58, you’ll get S/22,68 back on {deadlineText}…”* — expect the current decimal-point format (`S/105.84`), i.e., `S/41.58` and `S/22.68`. Acceptable alternative: round the deposit to a whole number too (`S/106`), using whole numbers for the deposit, price, and refund. The current mix must not remain.

### A-02 · Double period at the end of the readback date — Sev. 1

- **Evidence:** *“…on Saturday, Dec. 12, 11:53 p.m.. If the group doesn’t reach…”* (Confirm screenshots). `fmtDeadline` ends in “p. m.” and the template adds another period.
- **Exact fix:** In the `.readback .note` string, replace `el ${deadlineText}.` with `el ${deadlineText.replace(/\.$/, '')}.`.

### A-03 · Shop name prefilled with someone else’s business name — Sev. 2

- **Evidence:** A new user (no localStorage) sees “Bodega Quispe” already entered in the field (`app-sin-cuenta-390.png`). This is the default in `useState(... || "Bodega Quispe")`: for a real shopkeeper, it’s someone else’s business, and they could confirm a spot under the wrong name.
- **Exact fix:** Default to `""` (just `localStorage.getItem("ofelta_bodega") || ""`), keep `placeholder="Ej. Bodega Quispe"`, and disable the primary account button with `disabled={!bodega.trim()}` or show an error on tap: *“Enter your shop’s name”*.

### A-04 · Mobile header layout and v1 logo — Sev. 1

- **Evidence:** `.app-head` is 116 px tall on mobile because the “No account yet” chip wraps onto a second row as a lone pill (`app-sin-cuenta-390.png`); the logo image is `/logo-ofelta-icon.svg` (v1, illegible at 40 px).
- **Exact fix:** In CSS, `@media (max-width:640px){ .app-head{flex-wrap:wrap} .chip-ok{white-space:nowrap} }`, and in `App.tsx`, change the header logo’s `src` to `/logo-ofelta-icon-v2.svg`.

### A-05 · Two green primary buttons compete in the no-account state — Sev. 2

- **Evidence:** The no-account state shows two green `.btn-primary` buttons, each 74 px tall (because the 20 px text wraps onto 2 lines): “Create my account with my fingerprint” (card 1) and “First, create your account with your fingerprint” (order card 2). This violates the system rule of “one primary action per screen” and suggests the second button also moves the user forward.
- **Exact fix:** When `!auth`, switch the order button to `btn-ghost block` (same text, same minimum height of 48 px); restore `.btn-primary` only once the account is created. Selector: conditional class on the button in the “2 · Open order” card.

### A-06 · Confirm doesn’t disclose the fallback price — Sev. 2

- **Evidence:** The order card does display “Test price — updates when connected.” when Reflector doesn’t respond (`app-pedido-1440.png`, fix already integrated), but the Confirm readback gives no warning and promises amounts calculated from that fallback as exact figures.
- **Exact fix:** Inside `.readback`, after the refund note, add this conditional: `{rate.source === "demo" && <div className="note">Precio de prueba — se actualiza al conectar.</div>}`.

### A-07 · Technical panel visible in the shopkeeper interface — Sev. 2

- **Evidence:** `.dev-panel` (contract, demo account, order source) always renders at the bottom of the sidebar (`app-confirmar-1440.png`). It’s useful in a hackathon demo; in production, it violates the no-jargon rule.
- **Exact fix:** Wrap the block in `{import.meta.env.DEV && (<div className="dev-panel">…</div>)}` in `App.tsx`.

### A-08 · Three different group sizes for the same demo order — Sev. 2

- **Evidence:** The landing page advertises 20 shops (hero and widget), the hero’s HTML badge says “32 SHOPS,” and the order fetched from testnet uses 2/4/6 tiers (the app shows “5 more needed for the best price” with 1 already in). The dev panel itself acknowledges this (“2/4/6 tiers; the landing page shows a 5/12/20 example”), but the shopkeeper-facing screens don’t.
- **Exact fix:** (1) Badge text in `LandingV2.tsx`: `32 BODEGAS` → `20 BODEGAS`; (2) align the demo order with the 5/12/20 tiers when creating/seeding it (`tier*Min` parameters in the demo order). In the meantime, label the landing page widget “Example” (`Pedido de hoy · Aceite 1L` → `Ejemplo · Aceite 1L`).

### A-09 · Registration error copy mentions demo mode (reviewed in code, not captured) — Sev. 1

- **Evidence:** The `doRegisterPasskey` catch in `App.tsx` sets the string *“Your account wasn’t created. Tap again — or use demo mode below. Your money hasn’t moved.”* The first half is good microcopy (puts responsibility on the system, gives a next step); the demo mode reference is internal and should not reach production.
- **Exact fix:** Production string: *“Your account wasn’t created. Tap again — your money hasn’t moved.”* Keep the demo variant only under `import.meta.env.DEV`.

### Verified as Correct (No Findings)

- Confirm primary button: measured at **64 px** on mobile and desktop.
- No horizontal overflow at 390 px (`scrollWidth` 375) — finding F-04 from the previous audit is resolved in the current implementation.
- FAQ `summary`: measured at **48 px** — previous F-07 resolved.
- Mobile hero eyebrow: one line (“GROUP BUY · TODAY”) — previous F-08 resolved.
- Fallback price note (“Test price — updates when connected.”) visible on the order card — previous F-06 resolved there (missing only on Confirm: A-06).
- Readback present and complete (shop, product, quantity, amount, outcome with date) before the final tap: the structure meets Nielsen #1/#5; the only issue is the arithmetic in A-01.

## Outstanding Items (Not Captured in This Audit)

- **“Done” state (spot saved):** Requires executing a commit; none was executed per the instruction not to submit transactions. Capture during the lead agent’s next demo with a prefunded demo account.
- **Registration error state:** Requires triggering WebAuthn and canceling at the OS prompt; the copy was audited in the code (A-09).
- **200% zoom and screen reader review:** Conducted in Iteration 12 (see next section); testing with an actual screen reader (NVDA/VoiceOver) remains pending.

---

## Iteration 12 — Accessibility: 200% zoom and reduced motion (completed)

**Method:** User’s Brave browser against `http://127.0.0.1:5173`. Emulated 200% zoom with a **720×450** CSS viewport (1440/2) — the same layout browser zoom produces. Emulated reduced motion with `emulateMedia({reducedMotion:'reduce'})` + reload, verified via the DOM (`matchMedia('(prefers-reduced-motion: reduce)').matches === true`). Screenshots: `landing-zoom720.png`, `app-zoom720.png`, `hero-reduced-motion-700.png` (SVG opened as a document, with the preference active from the first frame).

**200% zoom (effective viewport: 720 px):**
- Landing page: switches to one column (1024 breakpoint), H1 measured **61.2 px**, no horizontal overflow (`scrollWidth` 705 < 720). Eyebrow on one line, CTAs in a row without clipping. **No findings.**
- App: single centered 480 px column (side margins of ~120 px each at 720 px — correct responsive behavior under zoom, not a defect); primary element measured **64 px**; account chip on one line. **No new findings.**
- Note: at 720 px, the hero illustration falls below the fold (expected: scrollable material, not critical content), and its label text renders at ≈24 px (672 px rendered × 36/1000) — above the 20 px minimum.

**Reduced motion:**
- App/landing page HTML: computed `transitionDuration` for `.btn-amber` = **`0s, 0s`** (the tokens override `--motion-fast`/`--motion-panel` under the media query). `matchMedia` confirms the preference is active.
- Hero SVG (standalone document): `getAnimations()` on the three labels = **[0, 0, 0]** and computed opacity of label 3 = **1** at 350 ms after load — the internal animation is disabled, and the final state is visible from the first frame (`hero-reduced-motion-700.png`).

**Finding A-11 (sev. 2) — the landing page demo widget still animates content with reduced motion enabled:** `PriceDemo`/`LandingPriceWidget` updates the price and announces it via `aria-live` every 2.4 s without checking the preference; for screen reader users, this is a periodic interruption even without visual motion. **Exact fix:** in the widget’s `useEffect`, return early if `window.matchMedia('(prefers-reduced-motion: reduce)').matches` and leave the final state static (20 stores, S/41); the “+1 store” button can still respond to manual taps.

**Not verified (disclosed):** actual screen reader (NVDA/VoiceOver) on the app and landing page; 200% zoom on the *panel* (not built); WebAuthn prompt behavior with zoom/reduced motion enabled (OS-dependent, outside the page).

---

## Iteration 9 — Exact specs for the “ready” and “error” states (not captured: require a commit / WebAuthn)

The lead verified in the browser that the readback now reconciles (`S/105.84 saved today · If the price drops to S/41.58, you’ll get S/22.68 back on Saturday, Dec 12, 11:53 p.m.`, no double period). These two states were not captured here per instructions (do not execute new commits; the registration error requires triggering the OS WebAuthn prompt). Below is the **finalized spec** for implementing/capturing them without inventing anything — all values come from the current `App.tsx`/`app.css` code unless marked **change**.

### READY state — “Spot saved ✓”

**Layout**

| Element | Desktop (≥1024 px) | Mobile (<1024 px) |
|---|---|---|
| Container | `section.card.screen-card` in the main column of the 2-column grid (1fr + 380 px); width measured in the Confirm screenshot: **660 px** | Card spans the full width of `.app-col` (390 − 2×20 px padding = 350 px) |
| Screen order | 1st card “1 · Your store” (if applicable) → 2nd card: success → sidebar: My orders + dev-panel | Account → success → My orders (scroll) |
| Checkmark | Inline SVG **96×96 px**: `--color-market` circle r=44, white path `M28 50 l14 14 26-30`, `stroke-width=9`, round linecap/linejoin | Same, 96×96 px centered |
| Status message | Nunito **20 px / 900**, centered, 12 px top margin | Same; may wrap to 2–3 lines |
| Note | `.note` 17 px, `--color-ink-soft`, centered | Same |
| Single action | `btn-ghost block` “View order” (min. height **48 px**) | Same, full width |
| Accessibility | `aria-live="polite"` on the section: the screen reader announces the full message without navigation | Same |

**Exact copy (current code template):**

- Message: `Spot saved ✓ · {n} stores joined · Closes on {deadlineText}` — e.g., “Spot saved ✓ · 2 stores joined · Closes on Saturday, Dec 12, 11:53 p.m.”
- Note: “We’ll let you know right here when the order comes together or we refund your money.”
- Button: “View order” → returns to the “order” step (without losing the saved spot).

**Hierarchy:** the checkmark (96 px) is the sole focal point; the message is secondary; there is no oversized price on this screen (the amount was already shown on Confirm). No technical elements are visible in the store owner’s interface (hash/tx only in dev-panel).

**Acceptance criteria verifiable in screenshots (1440 and 390):**
1. Centered green circular checkmark, 96×96 px, with no clipping.
2. The message includes ✓, the store count, and the date with day+time; the count **matches** the filled dots on the order card upon returning (“View order”). Note: the current code calculates `{count + commits.length}` — if the post-commit `readOrder` already includes the new spot, the message overcounts by 1: check against the dots and, if they differ, switch to `{count}` alone.
3. Only one button visible on the card: ghost “View order,” ≥48 px tall.
4. No horizontal scrolling (`scrollWidth ≤ innerWidth` at 390 px) and no wallet/hash/USDC terminology on the card.

### ERROR state — alert above the cards

**Layout**

| Element | Desktop (≥1024 px) | Mobile (<1024 px) |
|---|---|---|
| Container | `div.alert-error[role="alert"]` **above** the 2-column grid, spanning the width of `.app-col` (1120 px) | Same position, 350 px column width; must be visible **without scrolling** when it appears (before the cards) |
| Box | Background `--color-error-tint` `#FDECEA`, text `--color-error` `#B42318`, radius **16 px**, padding **16 px**, weight 800, bottom margin 16 px | Same |
| Typography | Inherits 18 px body text (≥17 px ✓); contrast 6.12:1 (paper) / 6.57:1 (white) per `contrast.cjs` | Same |

**Exact copy by failure point (current code strings):**

| Trigger | Exact string |
|---|---|
| Passkey registration canceled/failed | “Your account wasn’t created. Tap again — or use the demo mode below. Your money hasn’t moved.” → **change A-09:** in production, remove the demo clause: “Your account wasn’t created. Tap again — your money hasn’t moved.” |
| Demo account setup failed | “Couldn’t set up the demo account. Tap again.” |
| Failed to save spot | “Your spot wasn’t saved. Tap again — your money hasn’t moved.” |

**Hierarchy:** the alert is the only red element on the screen and comes **before** any card; the button that failed stays in place (no movement or redraw) so retrying takes the same gesture. No technical details are shown to the store owner below the alert.

**Related finding A-10 (sev. 2):** the `.log` list below the store input displays raw error messages (e.g., WebAuthn’s `e.message`) in the same interface. **Exact fix:** do not render `ul.log` in production — wrap it in `{import.meta.env.DEV && <ul className="log">…</ul>}` or sanitize each entry to the equivalent user-facing string (the three in the table). Acceptance: trigger prompt cancellation in the lead’s demo via DEV and confirm that only the alert is visible; in the production build, the list does not exist in the DOM.

**Acceptance criteria verifiable in screenshots (1440 and 390):**
1. Alert visible without scrolling on mobile; text wraps to ≤3 lines at 390 px without clipping.
2. No code, hash, address, or raw exception message outside the dev-panel (and in production, not even there).
3. The button that failed remains enabled (except during submission, when it reads “Saving…”/opacity .55), and retrying takes the same tap.

### Empty-state spot illustration — `vacio-ofelta.svg`

`frontend/public/illustrations/vacio-ofelta.svg` (480×360): a striped awning with a blank tag hanging from it and an **open, empty box** with a dotted interior; same linework (6–7 px ink strokes) and v2/v3 palette. Verified at 320 px (reads as “stall with no merchandise”) and 96 px (recognizable awning+box silhouette; the tag blends into the scalloped edge, acceptable at that size — evidence in `design/screenshots/vacio-320.png` and `vacio-96.png`).

Specified integration for the empty “My orders” state: **120×90 px** image centered above the current text, structure `<div class="empty-state">{img}<p>…</p></div>` with the existing copy: “You haven’t saved a spot yet. When you do, it’ll appear here with its status in plain language.” Acceptance: at 390 px, the image does not overflow the card (350 px usable width), and the text remains at 17 px.

---

## Iteration 13 — Audit of the Actual “Ready” State (`qa-app-listo-1440.png`)

The main agent captured this state after a real on-chain demo commit (hash visible only in the technical panel, as intended). The screenshot received is a 1403×744 px crop centered on the success card and sidebar. The audit checks it against the Iteration 9 spec and lists at the end what the crop **cannot** verify.

**Meets spec:** centered circular green checkmark (≈88–96 px in diameter at this screenshot scale, within tolerance of the 96 px spec); complete status message readable at a glance (“Spot reserved ✓ · 5 stores joined · Closes Saturday, Dec 12, 11:53 p.m.”) with no double period; notification note below; the card’s only button is a full-width “View order” ghost button; “My orders” entry with avatar and “2 cases · S/105.84 set aside · Spot reserved ✓”; no wallet/hash/USDC terminology in the store owner’s interface (all of it appears only in the dev-panel).

### Findings

**L-01 (sev. 3) — The count in the status message does not match the actual order.** The message says “**5 stores** joined,” but the on-chain demo order had exactly **1 participant** (the demo account) at the time of the pre-commit screenshot, and the latest commit came from that same account: at most 2 distinct stores, not 5. The code calculates the number as `{count + commits.length}` (participants read from the chain **plus** local commits from the session), so each repeat commit from the same store inflates the count as if a new store had joined. This is precisely what acceptance criterion No. 2 of the Iteration 9 spec addresses (“the count matches the filled dots”). Also, if `readOrder` refreshes after the commit and already includes the account, `+ commits.length` counts it twice. **Exact fix:** in `App.tsx`, use only `{count}` in the success message (unique participants read from the chain after the refresh): `Plaza guardada ✓ · Entraron {count} bodegas · Cierra el {deadlineText}`. Acceptance: the number in the message = the number of filled dots visible after returning via “View order,” in the same screenshot.

**L-02 (sev. 2) — The notification note inherits the headline style.** In the screenshot, “We’ll let you know right here when the group order fills up or we refund your money.” appears at the same weight and size as the main message (20 px/900, ink) because `.success-check p` (0,1,1) overrides `.note` (0,1,0). The spec called for a visually secondary note (17 px, `--color-ink-soft`, normal weight). **Exact fix (CSS):** add `.success-check p.note { font-size: 17px; font-weight: 600; color: var(--color-ink-soft); }` to `app.css` after the `.success-check p` rule.

**L-03 (sev. 2) — Jargon-heavy funding logs remain visible above the success card.** Four cream-colored lines appear above the success card: “Getting test XLM…”, “Making room for test dollars…”, “Exchanging XLM for test dollars on the network…”, and “Account ready. You can reserve your spot now.” These come from the account card’s `.log` (finding A-10 from the previous iteration, still visible in this state). “XLM/dollars” in the store owner’s interface violates the zero-jargon rule. **Exact fix:** same as A-10 — do not render `ul.log` outside DEV (`{import.meta.env.DEV && …}`), or simplify the `fundDemoAccount` messages to “Setting up your test account…”.

**L-04 (sev. 1) — The success message omits the amount set aside.** The status message gives the store count and closing time but not the amount set aside; the amount (“S/105.84 set aside”) appears only in the My orders row. The spec called for a complete status message; the amount is part of what the store owner wants to confirm at a glance. **Exact fix (copy):** change the message to `Plaza guardada ✓ · {solesExact(depositPen)} guardados · Cierra el {deadlineText}` and move the count to the note: “There are {count} stores in this order. We’ll let you know here when it fills up or we refund your money.” (Apply together with L-01 to avoid duplicate counts.)

**Not verifiable from this screenshot (declared):** the crop does not show the app header or the full width at 1440 (so the checkmark cannot be measured in exact CSS pixels, nor can the full 2-column grid be confirmed). It also does not show the mobile state (no scrolling/alert: not applicable here). The main agent still needs to capture the mobile ready state; the “no horizontal scrolling” criterion was verified in Iteration 12 (`scrollWidth` 375 < 390 on the confirmation screen).
