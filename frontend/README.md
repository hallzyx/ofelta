# Browser app

[Home](../README.md) / [Documentation](../docs/README.md) / Frontend

The React app uses TypeScript, Vite and React Router. Start the [backend](../backend/README.md), then run `pnpm install --frozen-lockfile` and `pnpm dev` here. Use `http://localhost:5173`. By default [Vite](vite.config.ts) proxies `/api` and `/relayer`. Set `VITE_API_URL` only to override the API origin.

## Routes

| URL | Access | Entry point |
| --- | --- | --- |
| `/` | Public | [Landing, story and savings calculator](src/LandingV2.tsx) |
| `/PPT` | Public | [Pitch and synchronized speaker notes](src/pages/PitchPage.tsx) |
| `/bodega/ofertas` | Public | [Offer search, categories and sorting](src/pages/OfertasPage.tsx) |
| `/bodega/cuenta` | Public or signed in | [Access, activation or balance](src/pages/CuentaPage.tsx) |
| `/bodega/ofertas/:id` | Signed in | [Quantity](src/pages/PedidoPage.tsx) and [payment review](src/pages/ConfirmarPage.tsx); `?crear=1` starts a group |
| `/bodega/sala/:id` | Owner | [Receipt and group progress](src/pages/SalaPage.tsx) |
| `/bodega/mis-pedidos`, `/bodega/mis-colectas` | Signed in | [Order and group history](src/pages/MisPedidosPage.tsx) |

[The shell](src/pages/BodegueroShell.tsx) handles session restoration, route protection and navigation. Registration asks for passkey creation and ownership verification before activation. Later sign-ins require one confirmation. The browser-only alternative uses a different identity. Both paths require a secure context for cryptographic operations.

## Localization

[The catalog](src/lib/i18n.ts) uses the primary `navigator.language` at page load. `es`, `es-PE` and other Spanish variants use Spanish. All other values use English, even when Spanish is a secondary browser preference. Reload after changing the browser language. There is no manual override.

- Use `t("Spanish source")` for fixed text. Add its English value to the typed catalog. For variable text use `{0}`, `{1}` and pass values in order.
- Use `localized()` for known product labels and server errors. Keep database values, signing inputs, route names and shop names stable.
- Use `artwork()` for a localized SVG. The English variant uses the `#en` fragment so both languages share the same artwork.
- Prices are in PEN, test transactions use USDZ, and closing times use `America/Lima`. Native passkey dialogs are controlled by the browser or operating system.

[Demo controls](../docs/DEMO.md) · [Checks](../docs/TESTING.md) · [Historical generated bindings](src/bindings/ofelta/README.md)
