# OFELTA — Design System v3 Handoff

> Historical design record. For current behavior, see the [documentation map](../docs/README.md).

For the lead agent and whoever picks this up after the break. Every claim here is backed by evidence; anything not yet built is explicitly identified.

## (a) Completed and verified

- **Brand book** (`DESIGN.md`): concept, voice/vocabulary with microcopy by state, logos, color palette with state families, typography, layout, motion, accessibility, and a candid section on what hasn’t been built.
- **Canonical tokens** (`tokens.css`): 106 variables; covers **56/56** variables currently used by `frontend/src/styles/app.css` (verified by script on the second pass) → can replace `tokens.css`+`tokens-v2.css` by importing only this file before `app.css`, without touching the app.
- **Executable contrast check** (`contrast.cjs`): run with `node design/contrast.cjs` (Node v22.18.0). Actual result: **30/31 pairs rated AA or better**; the only FAIL = prohibited pair `price/field` (2.20:1), deliberately included to discourage its use for text. Full table in `AUDIT.md` (Appendix).
- **Components** (`components.css`, 34 `of-*` classes): derived 1:1 from the actual classes in `app.css`; cross-check: 0 undefined classes used in the preview, 0 undefined tokens used.
- **Living style guide** (`preview.html`): self-contained (local tokens/components + Google Fonts), opened and captured on desktop (primary button measured exactly 64 px, Anton loading). To open it: run `python -m http.server 8077 --bind 127.0.0.1` from the workspace root → `http://127.0.0.1:8077/design/preview.html` (Vite intercepts that route with the SPA: AUDIT finding F-12).
- **IA + personas** (`IA.md`, `PERSONAS.md`): 5-act map + per-screen budgets; 4 personas (Miguel from a role-play simulation—not a real interview—Rosa, champion, distributor).
- **Actual screenshots** (`screenshots/`, 7 PNGs): landing page desktop 1440 / mobile 390, mechanism desktop, app desktop/mobile, preview desktop ×2. Methodology in `AUDIT.md`.
- **Identity and illustrations v2** (pre-existing, referenced): v2/alt/icon logos in `frontend/public/`, illustration system in `frontend/public/illustrations/` (hero, mechanism, money saved, pickup—XML validated).

## (b) In progress / integration pending (lead agent)

- Replace both token files with `design/tokens.css` (same import order: tokens → app.css). No breaking value changes: names were preserved; values change only where v1/v2 differed (paper `#FFFBF0→#FFF6E3`, amber `#E8A317→#FFC53D`, price `#D9480F→#E4572E`, sand `#F3E9D2→#EAD9AE`)—all already in effect because of the cascade order (tokens-v2 is imported second).
- Rename app classes to `of-*` as each screen is updated (mapping: `.btn-primary→.of-btn-primary`, `.card→.of-card`, `.price-hero→.of-price-hero`, `.dots/.dot.on→.of-dots/.of-dot.is-on`, `.tier-item.reached→.of-tier-item.is-reached`, `.alert-error/warn→.of-alert-*`, `.chip-ok→.of-chip-state.is-saved`, `.success-check→.of-success`, `.v2-stamp→.of-stamp`, `.v2-price-tag→.of-price-tag`). Not a blocker: the old names still work with the new tokens.
- Audit fixes F-01…F-13 (details and severity ratings in `AUDIT.md`). Priorities: F-01/F-02/F-03 (legible hero on desktop and mobile), F-04 (overflow 402>390), F-05 (a single demo order scale).

## (c) Explicitly pending (specified, nothing built)

1. **Hero trail animation** (progressive drawing + falling tags using `--motion-tag-settle`): specified in DESIGN.md §6–§7. The SVG is currently static, and only the price widget is animated (JS 2,400 ms/store).
2. **Association/distributor dashboard (P-01…P-07):** specified in IA.md; no UI. The current “technical panel” is a developer tool, not the dashboard.
3. **Account recovery flow** (“I lost my phone”): addressed in the FAQ in prose; no screen. Minimum specification in IA.md §4.
4. **Real offline queue:** the microcopy “It’s saved on your phone” is specified; currently, a network failure triggers an alert + manual retry.
5. **Monochrome logo and simplified favicon variant** (<32 px): specified in DESIGN.md §2, no file.
6. **Wordmark converted to paths** for print: conversion pending (currently `<text>` with fallback fonts).
7. **Missing screenshots:** mechanism on mobile (F-03), confirm/done/error states in the live app, dashboard (doesn’t exist), reduced-motion in the preview.
8. **Screen reader and 200% zoom pass:** listed, not performed.

## (d) How to resume

1. Serve the guide: `python -m http.server 8077 --bind 127.0.0.1` → `http://127.0.0.1:8077/design/preview.html`.
2. Revalidate contrast after any color change: run `node design/contrast.cjs` and compare against the Appendix table in AUDIT.md.
3. Revalidate tokens after any rename: all 56 variables in `app.css` must still exist in `design/tokens.css`.
4. Start the app: Vite server at `http://127.0.0.1:5173` (already configured by the lead agent); capture screenshots at 1440×900 and 390×844 before claiming any visual improvement.
5. Read in order: `DESIGN.md` → `AUDIT.md` (open findings) → this handoff.

## (e) Unverified

- Whether the desktop/mobile passkey flow works end to end with cross-device QR login (pending the demo spike already noted in the conversation; this audit did not run it).
- Whether Reflector responds consistently on testnet: during the audit capture, the price source fell back to demo (3.780)—correct behavior, labeled in the dev-panel, but the feed instability has not been characterized.
- Actual comprehension by neighborhood store owners: Miguel is a role-play simulation. Validation with ≥5 real store owners (starting with the founder’s family) is still pending and is the highest-value task before the visual freeze.
