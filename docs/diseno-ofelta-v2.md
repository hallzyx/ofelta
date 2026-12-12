# OFELTA v2 — Comparative Audit and Visual System

> Historical design record. For current behavior, see the [documentation map](README.md).

**Initial verdict:** v1 had a solid, well-documented system (accessibility, Nielsen, microcopy, tokens) but a **generic visual identity**. v2 doesn’t rewrite the system: it gives it **a look, scale, and motif of its own**, matching the level of detail in the user’s references without copying them.

References studied live (1440px desktop and 390px mobile, with computed styles measured in the browser): [Genomap](https://genomap.arroz.dev/), [Awanta](https://awanta.arroz.dev/), [Tezeo](https://tezeo.arroz.dev/). OFELTA borrows neither their orange, electric blue, or magenta nor their default typographic choices. Instead, it adopts their **principles** (huge, distinctive headline, a single field of color, a motif inseparable from the mechanism, a demo inside the hero, short copy) and translates them to the **Peruvian wholesale market**: the neighborhood grocery store, predawn shopping, boxes piling up, and prices dropping in tiers.

---

## 1. Audit: OFELTA v1 vs. the Three References

| Dimension | Genomap | Awanta | Tezeo | OFELTA v1 (the problem) |
|---|---|---|---|---|
| **Hero scale/character** | Bricolage Grotesque **100 px**, line height 95 px, tracking −3.5 px. The headline *is* the layout | Bricolage **104 px** 800, line height 0.9. Two-line headline spanning the full content width | Bricolage **145.6 px** 800, line height 134 px. Takes up half the viewport | Fraunces declared but no hero scale specified: a landing page headline sized like a section heading. Nothing fills the screen: standard two-column SaaS hero |
| **Color** | Continuous cream field + **a single accent** (burnt orange on a keyword and the trail) | **Full-screen electric blue field**; sections alternate between blue/cream/dark like stage backdrops | Cream + ink, **one word** in magenta and a signature yellow dotted underline | Tentative green `#146B45`: buttons and accents on cream. The brand never “fills” anything. Sound palette, but decorative rather than immersive |
| **Visual motif integrated into the hero** | DNA trail with labeled event nodes and coordinates — the drawing **is** the product | Giant hand motif + phone with real UI and huge amounts ($2,140.50) | Dotted threads converging on a sample wallet + rotating circular seal | Stepped brand mark that reads as a **bar chart** at small sizes. No illustration system: zero drawings explaining the mechanism |
| **Demo/mockup in the hero** | The animated trail with nodes is the demo | Phone showing the live app (withdrawal pending, stop button) | Sample wallet card receiving live payments | None specified visually: “live example” was a phrase in the information architecture, not a composition |
| **Copy** | “Your path is your proof.” (5 words) + 2 supporting lines | “Your money knows when to say ‘hold on.’” + 2 lines | “Any coin in. Dollars out.” (4 words, one in color + underlined) | Plenty of sound sentences: they explain rather than declare. No market attitude, no memorable line |
| **Desktop rhythm** | Single field, trail running across the entire viewport, ticker at the bottom | Color bands by section, each section a full backdrop | Threads and cards recur as a system; sections with billboard-like breathing room | Generic, “sensibly” spaced sections: centered mobile column with dead space on either side on desktop |
| **Microdetails** | Monospaced coordinate labels (“12°02′S · 77°01′W”), “ON STELLAR / VERIFIED” badges, ticker | Checkmarked promises below the CTA, mode labels, cards numbered 1-2-3 | Rotating circular seal, numbers 1–4 in diamonds linked by a dotted thread, yellow dotted underline | Only status chips in the app. On the landing page: nothing. No seals, no numbering, no recurring visual signature |

### Why v1 feels generic (an honest summary)

1. **Scale:** nothing is sized to be seen from 2 meters away. The references set headlines at 100–145 px; v1 treated the headline like any other H2.
2. **Color without atmosphere:** green was a button accent, not a field. Awanta shows that a full-screen brand color *is* the identity.
3. **Wrong brand mark:** steps = bars. The visual shorthand for “falling prices” was literal and cold; there was no sign of a market, grocery store, box, or predawn shopping anywhere.
4. **No illustrations:** all three references **explain through drawing** (trail = history, hand = brake, threads = convergence). v1 explained everything in text and asked people to read. For a shopkeeper with their hands full, that’s exactly the kind of drop-off v1 itself identified.
5. **Copy without bite:** complete, friendly sentences. Missing is the short line with market attitude that sticks with you after you close the tab.

What v1 got right and **stays untouched**: rigorous accessibility practices, Nielsen, microcopy in soles, and the no-jargon rule. v2 changes the visual expression, not how the system works.

---

## 2. v2 Concept — “The Predawn Staircase”

OFELTA happens at **3:30 a.m. at the wholesale market**: shopkeepers trickle in, pool their orders, and the price drops in tiers. That moment defines the entire visual system:

- **The motif:** a **staircase of price tags** hanging from the scalloped edge of a market awning, descending from S/52 to S/46 to S/41 as little grocery stores join in along a dotted trail. These aren’t bars: they’re **market-stall price signs**, the very thing shopkeepers read every day.
- **The tags** are the recurring graphic unit across the site: in the hero they explain the tiers, in the app they display the giant price, and on the dashboard they show the amounts. Always with their hanging ring and ink shadow.
- **The stamps:** two ink stamps rotated −6° recur throughout the page like visual rituals: **“GROUP COMPLETE · 32 STORES”** (amber) and **“4 MORE STORES NEEDED”** (ink on amber). These badges do a job; they’re not decoration.
- **The scalloped awning trim** (semicircular arches) is the recurring section divider: the bottom edge of each backdrop.
- **The scroll-driven story** has 5 acts, one idea per screen, plenty of breathing room: ① Buy a little at a time, pay more → ② Pool orders, the price drops → ③ Your money is held safely → ④ Pick up your box → ⑤ If the group falls short, you get a refund (a visible branch of the mechanism, not buried in the FAQ).

Illustration principle (the user’s exact words): **“Make it as instructive as possible, so you understand it just by looking instead of reading; no letters crammed together, not too much cognitive load, the elements have room to breathe, clearly divided into sections, tells a story.”** Every illustration in §5 can be understood without reading a single sentence: visual tutorial first, text only to name what’s there.

---

## 3. v2 Palette (Full Color Fields, a Distinct Identity)

OFELTA doesn’t inherit Genomap’s orange, Awanta’s blue, or Tezeo’s magenta. OFELTA v2 is **a field of market green + poster paper + price-tag burnt orange/amber.**

| Token | Hex | Role | Verified contrast |
|---|---|---|---|
| `--color-field` | `#0A5C36` | **Hero field and backdrops**: full-screen deep market green | paper 7.53:1 · white 8.09:1 |
| `--color-field-deep` | `#084C2C` | Bottom of hero, dark bands | paper 9.39:1 |
| `--color-paper` | `#FFF6E3` | Poster paper (warmer than v1) | ink 14.82:1 |
| `--color-white` | `#FFFFFF` | Diagram cards on paper | — |
| `--color-ink` | `#17251D` | Poster ink: text, borders, illustration | 14.82:1 on paper (AAA) |
| `--color-amber` | `#FFC53D` | Final tag, accent word on field, CTA on green | on field 5.12:1 · ink on amber 10.09:1 |
| `--color-price` | `#E4572E` | Burnt orange: large price on light backgrounds, A in the logo | 3.43:1 → **only ≥24 px** |
| `--color-price-dark` | `#B33E08` | Price in normal-sized text on light backgrounds | 5.41:1 (AA) |
| `--color-amber-bright` | `#F28C28` | Arrow stroke in illustrations | graphic |
| `--color-toldo-red` | `#C1272D` | Awning stripes in illustrations | decorative, never text |
| `--color-error` / warning | `#B42318` / `#7A4A00` on `#FEF3C7` | Error / warning | 6.12:1 / 6.72:1 (AA) |

New v2 rules: (1) the hero is **a solid green field** — no cream with accents; (2) on the green field, the accent is **amber**, never burnt orange (2.20:1, illegible); (3) light sections use paper `#FFF6E3`, never clinical white as the overall background.

---

## 4. v2 Typography

| Use | Family | Role and rationale |
|---|---|---|
| **Landing page display** | **Anton** (Google Fonts) | Hand-painted market signage: a condensed grotesque with the all-caps presence of a wholesale market poster. Bricolage Grotesque was considered and rejected as the default: all three references use it, so it would feel like a familiar template. Anton also has proper accents and ñ in its Latin subset. Used **only on the landing page**, never in the shopkeeper app |
| **App UI + dashboard + landing page body** | **Nunito** (retained from v1) | Legibility for ages 45+: large x-height, open forms. App body 18 px, minimum 17 px — **unchanged** |
| **Labels, stamps, prices on tags, timers** | **IBM Plex Mono** | The voice of a ticket or checkout stamp: uppercase with 0.14 em tracking (“GROUP COMPLETE”, “4 MORE STORES NEEDED”, “CLOSES FRIDAY 18:00”) |

Display scale: H1 `clamp(54px, 8.5vw, 124px)`, line height 0.98, tracking ~0. Section H2: `clamp(38px, 4.6vw, 68px)`. On mobile, the H1 never drops below 54 px: character isn’t sacrificed for space; the layout adapts.

---

## 5. SVG Illustration System (the Drawing Is the Explanation)

One style across all 4 files: **thick ink strokes (6–7 px at scene viewBox scale), flat fills from the v2 palette, no gradients, no sentence-length text** (only prices like “S/52”, numbers 1-2-3, and the in-scene “S/”). Legible at 24–48 px as spot illustrations and scalable to hero size without losing clarity.

1. **[hero-ofelta.svg](../frontend/public/illustrations/hero-ofelta.svg)** (1200×640, on a green field) — *Clear without reading:* the early morning sun, two little neighborhood shops arriving along a dotted path marked with “+” signs, a main stall where the vendor lowers boxes in a stair-step pattern as three price tags hang progressively lower (**S/52 → S/46 → S/41**), and a shopkeeper already picking up her box. The entire mechanism in one scene.
2. **[mecanismo-ofelta.svg](../frontend/public/illustrations/mecanismo-ofelta.svg)** (1200×560, on paper) — *Diagram in 3 numbered panels:* **1** small stalls converging on a shared box · **2** descending price tags with an arrow and a shop counter (+1) · **3** the counter with a delivery checkmark. Below, the **refund branch** appears as a green strip: the box returns with its “S/600” — answering “What if we don’t get enough shops?” visually, not in a buried FAQ.
3. **[plata-guardada.svg](../frontend/public/illustrations/plata-guardada.svg)** (480×360) — *Safekeeping without words:* banknotes marked “S/” inside a box, protected by a shield with an amber clock-padlock: your money stays put, with a time limit, until enough shops join (or you get it back).
4. **[recojo-ofelta.svg](../frontend/public/illustrations/recojo-ofelta.svg)** (480×360) — *The handoff:* striped awning, counter, shopkeeper receiving her box with a green checkmark that says “Yes, it’s yours.”

---

## 6. Landing Page v2 — Section-by-Section Specs (Desktop and Mobile)

Overall rhythm: **one idea per viewport, real breathing room** (`--section-pad-y` 72–140 px, `--gutter` up to 96 px). No floating mobile-width column: on desktop, content uses the full width with gallery-style margins.

### S0 · Navigation Bar on the Green Field
- `--color-field` background, alternate logo (cream wordmark, amber A — `logo-ofelta-alt.svg`) on the left.
- Uppercase mono links, 15 px, 0.14 em tracking: *HOW THE PRICE DROPS · YOUR MONEY · PICKUP · QUESTIONS*.
- Amber pill CTA “Save my spot” (ink on amber, 10.09:1), ≥48 px tall.

### S1 · Hero (Solid Green Field, ≥100 svh)
- **Desktop (≥1024 px):** 12-column grid. Left (7 cols): mono label on amber “GROUP BUY — COOKING OIL, TODAY”; Anton H1 `clamp(72px…124px)`: **“TOGETHER, THE PRICE DROPS. ALONE, IT DOESN’T.”** with “DROPS” in amber; supporting copy in **2 lines max.**, Nunito 20 px, paper at 90% opacity: *“30 shops join forces. The price drops from S/52 to S/41. If not enough shops join, you get your money back on Friday.”* CTAs: primary amber 64 px “Save my spot →”, secondary paper outline “See how the price drops”.
- **Hero artwork:** `hero-ofelta.svg` fills the right side and bleeds to the bottom-right edge (5 cols, overlapping the scalloped divider). The circular amber **“GOAL MET · 32 SHOPS”** seal, rotated −6°, overlaps the S/41 tag. Below the CTAs, a row of brief reassurances with checkmarks: *Always in soles · With your fingerprint · If not enough shops join, you get a refund*.
- **Live demo:** the three tags settle into place one after another on load (52 → 46 → 41, `motion-tag-settle`), and the “X more needed” counter updates; the sequence replays when scrolling back. With `prefers-reduced-motion`, a static image at S/41 (the final state is always legible in text).
- **Mobile (<768 px):** H1 56–64 px, supporting copy 18 px, stacked full-width CTAs (primary 64 px), full-width illustration below (controlled `preserveAspectRatio="xMidYMid slice"` cropping to keep the tags visible), seal reduced to 84 px over the last tag. No carousels or hidden columns.

### S2 · Act 01 — “Buy a little at a time, pay more” (Paper)
- A single giant **S/52** price tag with an amber strikethrough and a mono label reading “BUYING ON YOUR OWN”. Anton H2: “Buy a little at a time, pay more.” One line of supporting copy. Left-aligned mono section number “01 — THE PROBLEM” as a recurring reading cue.

### S3 · Act 02 — “Shops join. The price drops. You pick up.” (Paper)
- H2 + `mecanismo-ofelta.svg` across the full usable width (max. 1200 px, centered with gutter). The diagram already includes the 1-2-3 numbering and refund branch: **no duplicate explanatory text**; the section’s only copy is the headline and one line: “And if fewer than 30 shops join, you get your money back automatically.”

### S4 · Act 03 — “Your money stays put until enough shops join” (Cream)
- 50/50 split: left, headline + 3 checkmarks with microcopy addressing concerns (*where the money is held, what day it comes back, who can see it*); right, `plata-guardada.svg` as a large spot illustration (≥320 px). Cream background for a visual break from the green hero.

### S5 · Act 04 — “Your box, on Monday” (Paper)
- Mirror of S4: `recojo-ofelta.svg` on the left, headline + 2 lines (pickup location, confirmation with a checkmark in the app) on the right. The awning’s scalloped edge opens the section as a divider.

### S6 · For Distributors and Associations (field-deep)
- Short dark backdrop: “Your truck leaves full. Your payment is secure.” Guaranteed upfront payment and pooled order volume in 2 mono bullets. Understated paper-outline CTA.

### S7 · Questions Behind the Worries (Paper)
- FAQ in the shopkeeper’s own words: *What if we fall short? · Where exactly is my money held? · Do I need to be tech-savvy? · What if I lose my phone?* Answers in 1–2 lines, no jargon. Simple accordion, targets ≥48 px.

### S8 · Closing (field, Scalloped Top Edge)
- Anton H1: “TOMORROW, THE PRICE DROPS AGAIN.” + amber CTA + mono note: “NOTHING TO INSTALL · WITH YOUR FINGERPRINT · IN SOLES”. Footer in field-deep with a small alternate logo and mono labels.

### Motion and Interaction (General)
- A single meaningful sequence: **the tag drops to its price tier** (`--motion-tag-settle`, slight overshoot), and the seal enters rotated −6°, scaling from 0.92→1. Nothing else moves.
- Section reveals: *fade + translateY(16px)*, 220 ms. With `prefers-reduced-motion`, everything stays static and the final price is visible in text.
- On hover, hero tags lift 2 px (ink shadow), no glow.

---

## 7. Identity v2 (Logos)

- **`logo-ofelta-v2.svg`** (primary on light backgrounds): awning symbol with three descending tags — the last one amber — + Anton wordmark in ink with a burnt-orange A. At small sizes, it reads as a “stall with falling prices”, **not** a bar chart: the tags have loops and sit at an angle, arranged along the awning’s scalloped edge.
- **`logo-ofelta-icon-v2.svg`**: the symbol alone on a green tile (app icon/favicon, minimum 24 px).
- **`logo-ofelta-alt.svg`** (green-field variant): full lockup on green (cream wordmark, amber A) for the hero navigation and footer. This is the version the landing page uses against the green backdrop.

---

## 8. What Stays from v1 (Nonnegotiable)

- **Shopkeeper app:** Nunito, 18 px body text (17 px minimum), targets ≥48 px and primary CTA 64 px, AA contrast on light surfaces, **no crypto jargon** (everything in soles), mapped Nielsen heuristics (visibility: “4 more shops needed”, error prevention through read-back, help from the champion), and v1 state microcopy. Only the app’s visual styling changes: paper `#FFF6E3` and tag/amber accents from this palette.
- **The v1 information architecture for screens B-01…B-08 and P-01…P-07 remains in effect**; v2 revises only the landing page’s presentation and the illustration/motif system.
- **Association dashboard:** Nunito + IBM Plex Mono, 16 px minimum in dense desktop tables.

## 9. What the Main Agent Must Implement on the Landing Page

1. Import `tokens-v2.css` (Anton/Nunito/IBM Plex Mono fonts via Google Fonts in `index.html`) and use `logo-ofelta-v2.svg` / `logo-ofelta-alt.svg` according to the background.
2. Hero on `--color-field` at 100 svh with the 7/5 grid described above, `hero-ofelta.svg` bleeding to the edge, the “GOAL MET” seal overlaid, and the tag micro-animation (with a static `prefers-reduced-motion` fallback).
3. Sections S2–S8 in the order and with the headlines/copy specified in §6, the scalloped awning edge (`.ofelta-scallop`) as a divider between backdrops, and the illustrations from `frontend/public/illustrations/` in their respective acts (full-width mechanism diagram in S3; spot illustrations ≥320 px in S4/S5).
4. On mobile: H1 ≥54 px, stacked full-width CTAs, hero illustration below the text without cropping the S/52→S/41 tags, and targets ≥48 px throughout the FAQ.

*OFELTA v2 — “the dawn staircase”: an awning, boxes coming together, and price tags dropping. The illustration explains; the text just names things.*
