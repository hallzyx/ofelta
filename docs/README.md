# Documentation map

[Ofelta home](../README.md) · [Architecture](../ARCHITECTURE.md) · [Security](../SECURITY.md)

## Current implementation

| Start here if you want to… | Read | Verify against |
| --- | --- | --- |
| Present the product | [Demo guide](DEMO.md) | [Slides and script](../frontend/src/pages/PitchPage.tsx) |
| Trace a browser purchase | [Architecture](../ARCHITECTURE.md) | [Checkout client](../frontend/src/lib/api.ts) |
| Inspect access and translation | [Frontend](../frontend/README.md) | [Language selection](../frontend/src/lib/i18n.ts) |
| Run the service | [Backend](../backend/README.md) and [HTTP API](API.md) | [Server](../backend/server.ts) |
| Check on-chain settlement | [USDZ evidence](liquidacion-usdz-v2.md) and [contract guide](../contracts/ofelta-pooled/README.md) | [Rust implementation](../contracts/ofelta-pooled/contracts/ofelta_pooled/src/lib.rs) |
| Reproduce checks | [Testing](TESTING.md) and [security](../SECURITY.md) | [Testnet integration](../backend/integration.test.ts) and [contract tests](../contracts/ofelta-pooled/contracts/ofelta_pooled/src/test.rs) |

## Design history and early prototypes

These records describe earlier iterations, not the current operating contract. They may show older prices, names, simulated flows and color palettes. For current behavior, follow the guides above.

- **Product:** [Original USDC prototype](LEGACY.md) · [Marketplace proposal](ofelta-v2-marketplace-backend.md) · [Generated JS bindings](../frontend/src/bindings/ofelta/README.md)
- **Research:** [Personas](../design/PERSONAS.md) · [Information architecture](../design/IA.md) · [Initial audit](../design/AUDIT.md) · [App audit](../design/AUDIT-APP.md)
- **Visual system:** [First design](diseno-ofelta.md) · [Comparative review](diseno-ofelta-v2.md) · [Brand book](../design/DESIGN.md) · [Design handoff](../design/HANDOFF.md)
- **Iteration:** [Redesign log](../design/REDESIGN.md) · [Landing decisions](../redesign-landing/DECISIONES.md) · [Screenshots](../design/ofelta-azul/)
