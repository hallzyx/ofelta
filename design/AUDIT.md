# OFELTA — Initial Audit of the Implemented System (v3)

> Historical design record. For current behavior, see the [documentation map](../docs/README.md).

An honest audit of what runs today (`frontend/src/App.tsx` + `LandingV2.tsx` + `styles/app.css` + imported v1/v2 tokens) against the system in this folder (`design/`). Nielsen severity scale: 0 = no problem · 1 = cosmetic · 2 = minor · 3 = major · 4 = catastrophe.

## Methodology and Evidence

- **Actual screenshots** taken in the user’s browser (Brave) against the Vite dev server at `http://127.0.0.1:5173` (real app, Stellar testnet data) and the live style guide served via `python -m http.server 8077` (because Vite intercepts `/design/preview.html` with its SPA fallback — see F-12). Viewports: **1440×900** and **390×844**.
- Files in `design/screenshots/`: `landing-desktop-1440.png`, `landing-mobile-390.png`, `landing-mechanism-1440.png`, `app-desktop-1440.png`, `app-mobile-390.png`, `preview-desktop-1440.png`, `preview-components-1440.png`.
- **What’s real and what isn’t:** the app tested is the real one (order read from testnet, exchange rate with a demo fallback labeled in the technical panel). The preview screenshots show isolated components in the guide, not the app. No transactions were executed during this audit.
- Contrast ratios: calculated by running `node design/contrast.cjs` (see Appendix). Token/class cross-check via script (Python): 106 tokens defined, 0 used but undefined; 34 `of-*` classes defined, 0 missing from the preview; **all 56/56 variables used by `app.css` are in `design/tokens.css`** (verified drop-in replacement).

## Findings

| ID | Finding (screen / evidence) | Sev. | Fix |
|---|---|---|---|
| F-01 | **Desktop hero: the illustration renders too small.** Measured: in the right column, the scene renders at ~627 px wide from a viewBox of 1200 → the S/52/S/46/S/41 labels have an effective text size of ≈13–14 px, and there is a large green gap between the headline and the artwork (`landing-desktop-1440.png`). The mechanism — the product explanation — is unreadable from 2 m away. | 3 | Crop the viewBox to the relevant area (stall + tags + small shops, ~840×560) or scale the artwork to a rendered width of ≥760 px; effective label text ≥17 px at 1440 px. Awaiting implementation by the lead agent |
| F-02 | **Mobile hero: the stamp obscures the explanation.** At 390 px, the “TARGET MET” stamp covers the S/41 label and the shopkeeper picking up the order; the illustration is cut off at the fold, and the labels render at an effective ~8 px (`landing-mobile-390.png`). | 3 | On mobile: position the stamp outside the artwork (below, on the left) or use an illustration variant cropped to the stall; never overlap the three labels |
| F-03 | **Mobile mechanism diagram unreadable at this scale.** The 1200-unit diagram is displayed at 390 px: effective price text ≈10 px, below the 17 px minimum for this audience. No mobile screenshot taken in this pass: evidence = scale calculation (390/1200 × 32 text units ≈ 10.4 px); screenshot explicitly marked as pending. | 3 | Mobile diagram view: 3 legible stacked panels or horizontal scrolling with snap; verify with a screenshot before signing off |
| F-04 | **Horizontal overflow in the mobile app:** `scrollWidth` 402 px vs. viewport 390 px (12 px excess), and the “No account yet” chip wraps onto 3 lines inside `.app-head` (`app-mobile-390.png`). | 2 | Apply `min-width:0` to the title, shorten the chip to “No account” with `white-space:nowrap` + `flex-shrink:0`, or place the chip below the title at <640 px |
| F-05 | **Three different order scales coexist:** the landing page mentions 30 shops (hero), the demo widget 20, the stamp 32, and the real on-chain order has tiers of **2/4/6 shops** at USD 14/12.5/11, which the app displays as S/53 (screenshot `app-desktop-1440.png`, demo exchange rate 3.780). Same product, four different answers to “What’s the minimum?” | 2 | Use a single demo specification (e.g., threshold 20, tiers 5/12/20, prices S/52/46/41) across copy + on-chain seed + widget + stamp; meanwhile, label the landing page as an example (“sample order”) |
| F-06 | **Reflector fallback invisible to shopkeepers:** when the feed fails to respond, the app uses the 3.780 demo rate, disclosed only in the technical panel (13 px monospace); the price card says nothing. Nielsen #1: visibility of system status. | 2 | Add a note to the order card when the fallback is active: “Test price — updates when connected” (same tone as the dev panel, in 17 px Nunito) |
| F-07 | **FAQ `summary` measures 40 px** (`app.css` `.faq summary { min-height: 40px }`), below the system’s 48 px minimum touch target. | 2 | Increase to 48 px with vertical padding; verify in a mobile screenshot |
| F-08 | **Hero eyebrow wraps onto 2 lines** at 390 px (“GROUP BUY — OIL, / TODAY”), making the pill look broken. | 1 | Shorter mobile copy (“GROUP BUY · TODAY”) or `white-space:nowrap` with a 13 px font size only here |
| F-09 | **Mobile H1 changes the rhythm:** at 390 px, “TOGETHER, THE PRICE DROPS.” fits on a single line (the headline goes from 3 lines to 2), losing the punch of the desktop version. | 1 | Use explicit line breaks (one `<span>` per line) instead of relying on wrapping; retain the 54 px minimum |
| F-10 | **Brand symbol inside the alternate lockup is illegible at the 44 px header size:** the internal detail (scalloped trim + 3 tags) becomes a blur in `landing-desktop-1440.png` and the app header. | 2 | At <56 px high, use only the tile-style brand symbol (icon-v2) without the internal wordmark, or a simplified favicon variant (see HANDOFF) |
| F-11 | **Dead and duplicate code:** `App.tsx` still contains the unused v1 `Landing` component (the app exports `LandingV2`) and two nearly identical implementations of the price/dots widget. A potential source of future inconsistencies. | 1 | Delete the old `Landing` and consolidate the price widget into a single component |
| F-12 | **The live style guide does not open at the expected path:** `http://127.0.0.1:5173/design/preview.html` returns the Vite SPA, not the file. It works only via a static server (`python -m http.server 8077`) or by copying it to `frontend/public/`. | 1 | Command documented in HANDOFF; copying `design/` to `frontend/public/design/` suggested if serving via Vite is desired |
| F-13 | **Technical panel visible in the shopkeeper interface** (contract, order source, demo key) in the same column as “My orders” on desktop: appropriate for the hackathon demo, **prohibited in production** (violates the zero-jargon rule). | 2 | Put it behind a demo flag (`import.meta.env.DEV`) or on a separate route before any real deployment |

### What Has Already Been Fixed (Verified in Screenshots)

- **Two-column desktop app layout:** fixed and integrated — `app-desktop-1440.png` shows a 660 px main column + a sticky 380 px “My orders” sidebar, with no floating column surrounded by wasted space (original severity 2, resolved).
- **Duplicate price:** in the current app, the price appears only once per card (prominent price + strikethrough) — resolved.
- **Contrast in use:** 30/31 pairs rated AA or higher by the script; the only FAIL is the documented prohibited pair. No production text uses the prohibited pair (verified in the CSS: only paper/amber/white appear on `--color-field`).

## Appendix — Actual Output of `node design/contrast.cjs`

| Pair | Color combination | Ratio | Level |
|---|---|---|---|
| ink / paper (body text) | #17251D on #FFF6E3 | 14.82:1 | AAA |
| ink / white (cards) | #17251D on #FFFFFF | 15.92:1 | AAA |
| ink-soft / paper (supporting text ≥17px) | #3D4A42 on #FFF6E3 | 8.66:1 | AAA |
| ink-soft / white | #3D4A42 on #FFFFFF | 9.31:1 | AAA |
| ink / cream (alternate backgrounds) | #17251D on #FFEFC9 | 13.98:1 | AAA |
| market-dark / paper (headlines, links) | #0B4A2F on #FFF6E3 | 9.60:1 | AAA |
| market / paper (accent text) | #146B45 on #FFF6E3 | 6.07:1 | AA |
| price-dark / paper (normal-size price text) | #B33E08 on #FFF6E3 | 5.41:1 | AA |
| price-dark / white | #B33E08 on #FFFFFF | 5.82:1 | AA |
| price / paper (amount ≥24px ONLY) | #E4572E on #FFF6E3 | 3.43:1 | AA large / UI |
| price / white (amount ≥24px ONLY) | #E4572E on #FFFFFF | 3.68:1 | AA large / UI |
| white / market (primary button) | #FFFFFF on #146B45 | 6.52:1 | AA |
| white / market-dark (primary hover) | #FFFFFF on #0B4A2F | 10.32:1 | AAA |
| ink / amber (amber hero button) | #17251D on #FFC53D | 10.09:1 | AAA |
| ink / amber-bright (graphic) | #17251D on #F28C28 | 6.49:1 | AA |
| paper / field (hero headline) | #FFF6E3 on #0A5C36 | 7.53:1 | AAA |
| white / field | #FFFFFF on #0A5C36 | 8.09:1 | AAA |
| amber / field (hero accent word) | #FFC53D on #0A5C36 | 5.12:1 | AA |
| paper / field-deep (dark backdrop) | #FFF6E3 on #084C2C | 9.39:1 | AAA |
| price / field (PROHIBITED for text) | #E4572E on #0A5C36 | 2.20:1 | FAIL |
| saved: market-dark / market-tint | #0B4A2F on #DCE8DD | 8.17:1 | AAA |
| in progress: warning-ink / warning-tint | #7A4A00 on #FEF3C7 | 6.72:1 | AA |
| target met: paper / field | #FFF6E3 on #0A5C36 | 7.53:1 | AAA |
| refunded: price-dark / price-tint | #B33E08 on #FFE3D3 | 4.76:1 | AA |
| target met (light alternative): ink / market-tint | #17251D on #DCE8DD | 12.61:1 | AAA |
| error / paper | #B42318 on #FFF6E3 | 6.12:1 | AA |
| error / white | #B42318 on #FFFFFF | 6.57:1 | AA |
| warning-ink / warning-tint | #7A4A00 on #FEF3C7 | 6.72:1 | AA |
| focus / paper (3px UI ring) | #B33E08 on #FFF6E3 | 5.41:1 | AA |
| ink-soft / sand (UI border) | #3D4A42 on #EAD9AE | 6.66:1 | AA |
| market / white ("on" dot border) | #146B45 on #FFFFFF | 6.52:1 | AA |
