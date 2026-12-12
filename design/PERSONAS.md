# OFELTA — Personas

> Historical design record. For current behavior, see the [documentation map](../docs/README.md).

Four personas drive every design decision. The first comes from a **role-play simulation** run during the design conversation (subagent `bodeguero-persona`). It’s an interpretation informed by the founder’s real-life background (family of shopkeepers, work as a street vendor), **not** an interview with an actual shopkeeper. It’s labeled as such on every persona card. Validating it with real people is a HANDOFF task.

---

## P1 · Miguel Ángel Quispe Torres, 54 — the shopkeeper *(from the simulation)*

- **Background:** Has run Bodega Quispe, a corner store in San Juan de Lurigancho, for 18 years. Formerly a street vendor at local markets, he knows the cost of buying in small quantities and the pain of getting up early to go to the wholesaler. The store supports his family.
- **Device:** Samsung Galaxy A14. The side-mounted fingerprint reader **fails because carrying boxes dries out his hands** (in the simulation, it failed twice in a row, and his unlock pattern saved him). Limited mobile data; store WiFi. Wears reading glasses; small print tires his eyes.
- **Accounts:** Uses Yape daily (accepts payments via QR code/speaker). His son Diego set up his Google email account: he **doesn’t remember the password** and stays signed in. He distrusts links because he knows about scams involving fake Yape screenshots.
- **Fears (in his own words):** *“Where exactly does my money go? Does the champion get it? What if I lose my phone?”* If anything takes too long while customers are waiting in line, he gives up.
- **Critical screens:** B-01/B-02 (Sign up and View price). In the simulation, he abandoned the Google sign-up flow in under a minute and completed the fingerprint flow using his unlock pattern as a fallback.
- **Design requirements:** No passwords to remember, fingerprint **or pattern** with no dead ends, amounts in soles in extra-large type, and the refund date always visible.

## P2 · Rosa Quispe, 51 — the wife who opens the store

- **Background:** Runs the store in the mornings while Miguel buys stock. Tracks cash and customer tabs in a notebook. She signs off on the fewest screens and is the quickest to spot an odd price.
- **Device:** Takes turns using the same family Android phone and has a basic phone of her own with Yape. Less patient with menus than Miguel and more direct: if she doesn’t understand something in 5 seconds, she puts down the phone and serves customers.
- **Fears:** Being charged twice or having an order “go missing” with no paper record to prove it existed. She values a simple confirmation (a large checkmark + a status message) more than any explanation.
- **Critical screens:** B-04 (Spot reserved) and B-05 (My orders). She needs one sentence telling her *how much she put in, when the order closes, and what day she’ll get her money back if the group falls short*.
- **Design requirements:** Status messages in the plain language she’d use in her notebook (“Reserved,” “You’ll get your money back on Friday”), with no ambiguous chips or technical shades of gray.

## P3 · The association champion, 47 — the recruiter

- **Background:** A senior shopkeeper in the market/area who keeps the list of stalls and organizes the group order in person (WhatsApp group, paper notices at the market). He’s the onboarding channel: OFELTA reaches stores through his link, not through an app store.
- **Device:** Android phone with mobile data, WhatsApp all day, old laptop for downloading reports on Sundays.
- **Fears:** The project will make him look bad if money goes missing or refunds are delayed. His reputation is his capital.
- **Critical screens:** P-07 (Invite stores) and P-04 (Close order with checklist). He needs to see how many stores have joined and how much money has been collected without having to ask anyone.
- **Design requirements:** A link/QR code he can share without explaining the technology; a “Still need N” view he can read aloud at the association meeting.

## P4 · The distributor’s sales representative, 38 — the price setter

- **Background:** Coordinates delivery routes to stores in a given area. Currently sells in small quantities, extends informal credit, and occasionally has to write off bad debts. She’s interested in pooled volume + guaranteed payment up front.
- **Device:** Laptop with ERP software + mobile phone. A power user comfortable with dense tables and data exports.
- **Fears:** The “pooled order” won’t be paid in full, or complaints will come in with no record of who confirmed what.
- **Critical screens:** P-02/P-04 (Publish pricing tiers and Close order) and P-06 (Accounting reports).
- **Design requirements:** Published pricing tiers can’t be changed once the order opens, anyone on her team can follow the closing checklist, and contributions can be traced by store (who put in how much) without relying on chat screenshots.

---

## Persona → critical screen → acceptance criteria map

| Persona | Critical screen | Verifiable acceptance criteria |
|---|---|---|
| Miguel (P1) | B-01 Sign up · B-02 Price | Sign-up in ≤3 min with help the first time; fingerprint **or pattern** with no dead ends; price in soles ≥48 px |
| Rosa (P2) | B-04 Spot reserved · B-05 My orders | One sentence covers the amount, closing time, and refund date without another tap |
| Champion (P3) | P-07 Invite · P-04 Close | Link/QR code generated in ≤1 min; “Still need N” visible without opening a detail view |
| Distributor (P4) | P-02 Pricing tiers · P-06 Reports | Published tiers locked against edits once the order opens; exportable CSV with amounts by store |
