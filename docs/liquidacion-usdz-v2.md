# USDZ settlement · V2 verification record

[Home](../README.md) / [Documentation](README.md) / Settlement

**Result:** Testnet order 1 executed with one participant and a one-shop threshold. A 10 USDZ deposit paid 9.90 USDZ to the distributor and 0.10 USDZ to Ofelta in the same transaction. This is a contract test, not a marketplace customer payment.

[Deployment](https://stellar.expert/explorer/testnet/tx/1c39fa2006828c88c8c1ee8a6ec770a55953ef6dd01bc067f43dcbdb9e1bb12b) → [Create order](https://stellar.expert/explorer/testnet/tx/da512ac4cb70de50cb49c86f0aee82044f542ac6d51f7db5c5bdbce464bbe277) → [Deposit](https://stellar.expert/explorer/testnet/tx/9a17fed8e47fe0e4c59f3983650bae6bc6190d87ba153e5789c75279a38b3650) → [Close and split](https://stellar.expert/explorer/testnet/tx/df0ac8aa8c23981ca0ec20268b6e20c95135715f2fb1e4ebfcd5160db50d0421)

## Deployment manifest

| Public identifier | Testnet value |
| --- | --- |
| [Contract](https://stellar.expert/explorer/testnet/contract/CC3R5VQVHB7I4ENJZSSCM4XOEVNAKA65DIRIVGFLSHE5ST6LJ3AQSQAV) | `CC3R5VQVHB7I4ENJZSSCM4XOEVNAKA65DIRIVGFLSHE5ST6LJ3AQSQAV` |
| WASM SHA-256 | `b7427e1ad3b9b70a207b792bc0cd8677427a748738f174fe2285a3046ea0af33` |
| USDZ issuer | `GAT3ZHKSNSIHPSWO4UWSVKBQA6PADP27KWBMFYPJBZNTDKZCWTVXPDV2` |
| Stellar Asset Contract | `CAFVEUGCES3GCSWTLR6P2YKJ4LI3VQE3SFRTVFIA5Q2SW4XCUQBZUJIS` |
| Operator | `GATDWJ4KQSPP2SRREX6ZEXDW5ATVNEEEUZN6AX2LIWMEFZQXJF6BURTP` |
| Treasury | `GBRQ3DMXRSZ3KA54K2MVU6ZIRG5NAUQ6HAT6XO2WP5GXIKULN5NE6O7U` |

The `payout` event fields are `(order_id, gross, net, fee)`. The recorded values were `(1, 100000000, 99000000, 1000000)` in seven-decimal atomic units. Cross-check the two token transfer events and the final `Executed` state.

## Fee and refund rules

The contract deducts 100 basis points from the achieved price multiplied by total units. It rounds the fee down once in atomic units and pays the remainder to the distributor. Excess deposits go back to participants before the split. An incomplete or cancelled order returns every deposit with no commission.

The [web service](../backend/README.md) uses classic Stellar payments instead. It applies the same rule **per reservation**, so rounding can differ slightly from an aggregate contract order. Purchases created before the fee migration retain a zero fee. The web flow does not submit to the address above.

## Internal review

[Native tests](../contracts/ofelta-pooled/contracts/ofelta_pooled/src/test.rs) cover invalid tiers, operator and asset checks, authorization, duplicate and late commitments, cancellation, full refunds, tier discounts, repeated settlement, the 12-shop limit and rollback when the treasury cannot receive funds. The maximum batch was tested locally, not on public Testnet.

[The isolated integration test](../backend/integration.test.ts) independently checks the web flow against Horizon, including recipient accounts, amounts, restart and refunds. [Commands](TESTING.md) · [Read the deployed policy](../contracts/ofelta-pooled/README.md) · [Limits and risks](../SECURITY.md)

Testnet data can expire or be reset. The identifiers above describe this deployment, not a guarantee of future availability.
