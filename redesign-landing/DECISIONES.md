# OFELTA — Landing Page Redesign Decisions

> Historical design record. For current behavior, see the [documentation map](../docs/README.md).

**Concept (2 lines).** A market stall at dawn: a market-green backdrop, warm paper, a striped awning as the sole motif, and hanging price tags that drop. One idea per numbered section, with the illustration doing the explaining and the text simply naming it.

## What I Removed from the Current Landing Page (and Why)

- **Header with 4 links + duplicate CTA + logo icon** → just the word OFELTA. Above the fold, there’s ONE message and ONE CTA (“Save my spot”). Nothing else competes on the first screen.
- **“GROUP BUY · TODAY” badge, second button “See how the price drops,” and trust row with 3 checkmarks** → gone. Reassurance comes down to a single line below the CTA: “If not enough stores join, you get a full refund.”
- **“GROUP COMPLETE / 20 STORES” stamp over the hero** → gone; the illustration already says S/52 → S/46 → S/41 without a text overlay.
- **Eyebrow pill + 3-line headline featuring “NOT ALONE”** → 2-line headline: “Together, / It’s cheaper.”
- **Demo with 20 illegible dots, automatic increments every 2.8 seconds, and aria-live announcing periodic changes** → minimal demo with no autoplay: a large number, a segmented bar (5/12/20), ONE button. Starts at 11 stores so the first tap drops the price to S/46. The `aria-live` region only announces changes triggered by the user’s taps.
- **4 FAQ questions** → 3 (removed “What if I lose my phone?”; the app answers that, not this page).
- **Mention of Stellar/testnet in the footer** → removed from view. All that remains is “Demo prototype · No real money,” also flagged in the closing CTA.
- **Distributor section with 3 labels + button** → one sentence, one headline, and an understated link. Distributors are a secondary audience; they don’t compete with store owners.

## Palette and Typography (Ratios Calculated by Script, Not from Memory)

| Pair | Ratio | Use |
|---|---|---|
| Paper `#FFF9EE` on market green `#0B4A32` | 9.82:1 | Headlines and text on the brand backdrop |
| Price yellow `#FFC233` on green `#0B4A32` | 6.38:1 | Headline accent, reassurance note, and links on green |
| Ink `#153126` on paper `#FFF9EE` | 13.37:1 | Primary text |
| Soft ink `#3E5A4C` on paper | 7.23:1 | Supporting text |
| Ink `#153126` on yellow `#FFC233` | 8.68:1 | Buttons and S/52 price tag |
| Brick `#B3401E` on paper | 5.46:1 | Monospaced kickers, strikethrough, and FAQ “+” sign only |

All ≥ 4.5:1 (AA). Brick is also the second awning color, alongside paper.

**Typography.** Anton for headlines: a condensed poster typeface—the lettering store owners already read from a distance at the market. It delivers short, punchy messages in all caps without needing bold. Limited to phrases of 2–5 words. Body copy in Archivo (a humanist grotesque with open forms at 19–22 px) to reduce eye strain. Labels in JetBrains Mono at 12–13 px, the only text allowed below 14 px.

## Cognitive Budget per Section

Each section: monospaced kicker + headline + up to 2 lines of supporting copy + 1 visual. Hero: headline + 1 price line + refund note + 1 CTA + 1 illustration. Sections: 01 On your own, you overpay (S/52 price tag) · 02 Stores join, prices drop, you pick up (3-step diagram, dedicated mobile version) · 03 Watch the price drop (demo: number + bar + 1 button) · 04 Not enough stores? Your money comes back automatically (funds held safely) · 05 Your box on Monday (pickup) · 06 Your truck leaves full (distributors, no button) · 07 What everyone asks (3 FAQs) · Closing section with the same CTA. Section padding `clamp(96px, 12vw, 160px)`; text width ≤ 38em, excluding the visual; targets ≥ 56 px.

## Pass 1 → Pass 2 (Screenshot Review, 3 Seconds per Screen)

1. **The headline broke across 3 lines** (“TOGETHER, / IT’S / CHEAPER.”) and yellow dominated the screen → I reduced the display size to `clamp(62px, 7vw, 104px)` so “IT’S CHEAPER.” now fits on one line.
2. **The hero illustration looked small and floated near the bottom** (the SVG has internal whitespace at the top left) → widened the artwork column to 122% with `justify-self: end` and reduced the vertical space above the text block.
3. **The awning stripe cut off at the top edge** looked like a mistake → moved it to the bottom edge of the hero, like an awning valance hanging over the next section.
4. Verified in screenshots: no horizontal overflow at 390 px, full-width CTA on mobile, demo readable at a glance.

## Remaining Self-Critique (Honest)

- **The hero illustration still doesn’t command attention.** The reused SVG has a lot of internal whitespace on the left and at the top. Enlarging it to 122% helps, but compared with Genomap/Awanta/Tezeo—where the visual motif fills the hero—the stall here still “lives” in the right-hand third. A custom illustration drawn to fit the green backdrop from the outset would take it up a notch.
- **The awning stripe at the bottom of the hero looks like teeth from a distance** (alternating red and white against the paper). It works as a motif, but a genuinely scalloped edge (semicircles) would say “awning” more than “racing flag.”
- **No social proof or real photography.** The references don’t overdo either, but Awanta turns its live demo into proof; here the demo is in section 03, and the hero relies entirely on the illustration.
- **The demo stops at 20** (disabled button: “Final price: S/41”) with no way to restart without reloading. Acceptable for a prototype, disappointing as a toy.
- **The distributor section is the weakest**: one sentence promises guaranteed payment, but without a second element (a box with a checkmark or a volume figure), it feels like a bare assertion compared with the specifics elsewhere.
- **Anton in all caps gets tiring** with longer headlines; it works for now because each headline is ≤ 4 words. Keep it out of the body copy.

Actual screenshots in `shots/` (served over local HTTP at 127.0.0.1:8734 and captured in a browser at 1440 and 390): `hero-desktop-1440.png`, `demo-desktop-1440.png`, `hero-mobile-390.png`.
