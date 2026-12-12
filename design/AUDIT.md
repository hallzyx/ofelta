# OFELTA — Auditoría inicial del sistema implementado (v3)

Auditoría honesta de lo que hoy corre (`frontend/src/App.tsx` + `LandingV2.tsx` + `styles/app.css` + tokens v1/v2 importados) contra el sistema de esta carpeta (`design/`). Severidad Nielsen: 0 = sin problema · 1 = cosmético · 2 = menor · 3 = mayor · 4 = catástrofe.

## Metodología y evidencia

- **Capturas reales** tomadas con el navegador del usuario (Brave) contra el dev server Vite en `http://127.0.0.1:5173` (app real, datos de Stellar testnet) y contra la guía viva servida por `python -m http.server 8077` (porque Vite intercepta `/design/preview.html` con el fallback SPA — ver F-12). Viewports: **1440×900** y **390×844**.
- Archivos en `design/screenshots/`: `landing-desktop-1440.png`, `landing-mobile-390.png`, `landing-mechanism-1440.png`, `app-desktop-1440.png`, `app-mobile-390.png`, `preview-desktop-1440.png`, `preview-components-1440.png`.
- **Qué es real y qué no:** la app navegada es la real (orden leída de testnet, tipo de cambio con fallback demo etiquetado en el panel técnico). Las capturas de preview son de componentes aislados en la guía, no de la app. No se ejecutó ninguna transacción en esta auditoría.
- Contrastes: calculados corriendo `node design/contrast.cjs` (ver Apéndice). Chequeo cruzado tokens/clases por script (Python): 106 tokens definidos, 0 usados sin definir; 34 clases `of-*` definidas, 0 faltantes en preview; **56/56 variables que consume `app.css` están en `design/tokens.css`** (reemplazo sin romper, verificado).

## Hallazgos

| ID | Hallazgo (pantalla / evidencia) | Sev. | Fix |
|---|---|---|---|
| F-01 | **Hero desktop: la ilustración llega chica.** Medido: en la columna derecha la escena se renderiza a ~627 px de ancho desde un viewBox de 1200 → las etiquetas S/52/S/46/S/41 quedan con texto efectivo ≈13–14 px y hay un vacío verde grande entre el titular y el arte (`landing-desktop-1440.png`). El mecanismo —la explicación del producto— no se lee a 2 m. | 3 | Recortar el viewBox a la zona útil (puesto+tags+bodeguitas, ~840×560) o escalar el arte a ≥760 px renderizados; texto de etiqueta efectivo ≥17 px a 1440 px. Pendiente de implementación por el agente principal |
| F-02 | **Hero móvil: el sello tapa la explicación.** A 390 px el sello “SE JUNTÓ” cubre la etiqueta S/41 y a la bodeguera que recoge; la ilustración queda cortada en el pliegue y las etiquetas rinden a ~8 px efectivos (`landing-mobile-390.png`). | 3 | En móvil: sello fuera del arte (debajo, a la izquierda) o variante de ilustración recortada al puesto; nunca solapar las tres etiquetas |
| F-03 | **Mecanismo en móvil ilegible por escala.** El diagrama de 1200 unidades se sirve a 390 px: textos de precio ≈10 px efectivos, bajo el piso de 17 px para esta audiencia. No capturado en móvil en esta pasada: evidencia = cálculo de escala (390/1200 × 32 unidades de texto ≈ 10,4 px); captura pendiente declarada. | 3 | Vista móvil del diagrama: 3 viñetas apiladas legibles o scroll horizontal con snap; verificar con captura antes de darlo por bueno |
| F-04 | **App móvil con overflow horizontal:** `scrollWidth` 402 px vs viewport 390 px (12 px de más) y el chip “Sin cuenta aún” se envuelve en 3 líneas dentro de `.app-head` (`app-mobile-390.png`). | 2 | `min-width:0` en título, chip con `white-space:nowrap` + `flex-shrink:0` reducido a “Sin cuenta”, o chip debajo del título en <640 px |
| F-05 | **Tres escalas de pedido distintas conviven:** landing habla de 30 bodegas (hero), el widget demo de 20, el sello de 32, y la orden real on-chain de tramos **2/4/6 bodegas** con precios USD 14/12,5/11 que la app muestra como S/53 (captura `app-desktop-1440.png`, tipo de cambio demo 3,780). Mismo producto, cuatro historias de “cuál es el mínimo”. | 2 | Una sola especificación demo (p. ej. umbral 20, tramos 5/12/20, precios S/52/46/41) alineada en copy + seed on-chain + widget + sello; mientras tanto, rotular landing como ejemplo (“ejemplo de pedido”) |
| F-06 | **Fallback de Reflector invisible para el bodeguero:** cuando el feed no responde, la app usa 3,780 demo y solo el panel técnico (mono 13 px) lo declara; la tarjeta de precio no dice nada. Nielsen #1 visibilidad del estado. | 2 | Nota en la tarjeta de pedido cuando hay fallback: “Precio de prueba — se actualiza al conectar” (mismo tono que el dev-panel, en Nunito 17 px) |
| F-07 | **FAQ `summary` mide 40 px** (`app.css` `.faq summary { min-height: 40px }`), bajo el piso táctil de 48 px del sistema. | 2 | Subir a 48 px con padding vertical; verificar en captura móvil |
| F-08 | **Eyebrow del hero se parte en 2 líneas** a 390 px (“COMPRA GRUPADA — ACEITE, / HOY”) y la píldora se ve rota. | 1 | Texto más corto en móvil (“COMPRA GRUPADA · HOY”) o `white-space:nowrap` con tamaño 13 px solo ahí |
| F-09 | **H1 móvil cambia el ritmo:** a 390 px “JUNTOS BAJA.” entra en una sola línea (el titular pasa de 3 líneas a 2) y pierde el golpe de la versión desktop. | 1 | Cortes explícitos por línea (`<span>` por línea) en vez de confiar en el wrap; mantener piso 54 px |
| F-10 | **Isotipo dentro del lockup alt ilegible a 44 px de header:** el detalle interno (festón + 3 etiquetas) se vuelve mancha en `landing-desktop-1440.png` y en el header de la app. | 2 | A <56 px de alto usar solo isotipo-azulejo (icon-v2) sin wordmark interno, o una variante favicon simplificada (ver HANDOFF) |
| F-11 | **Código muerto y duplicado:** `App.tsx` aún contiene el componente `Landing` v1 sin usar (la app exporta `LandingV2`) y dos implementaciones de widget de precio/dots casi iguales. Superficie de inconsistencia futura. | 1 | Borrar `Landing` vieja y unificar el widget de precio en un componente |
| F-12 | **La guía viva no se abre por la ruta natural:** `http://127.0.0.1:5173/design/preview.html` devuelve el SPA de Vite, no el archivo. Solo funciona vía servidor estático (`python -m http.server 8077`) o copiándola a `frontend/public/`. | 1 | Documentado el comando en HANDOFF; sugerido copiar `design/` a `frontend/public/design/` si se quiere servir con Vite |
| F-13 | **Panel técnico visible en la superficie del bodeguero** (contrato, fuente de la orden, clave demo) en la misma columna que “Mis pedidos” en desktop: correcto para la demo de hackathon, **prohibido en producción** (viola la regla cero jerga). | 2 | Mover detrás de un flag de demo (`import.meta.env.DEV`) o ruta separada antes de cualquier despliegue real |

### Lo que ya se corrigió (verificado en capturas)

- **Desktop 2 columnas en la app:** corregido e integrado — `app-desktop-1440.png` muestra principal 660 px + lateral “Mis pedidos” 380 px sticky, sin columna flotante con márgenes muertos (severidad original 2, resuelto).
- **Precio duplicado:** en la app actual el precio aparece una sola vez por tarjeta (hero de precio + tachado) — resuelto.
- **Contraste en uso:** 30/31 pares AA+ por script; el único FAIL es el par prohibido documentado. Ningún texto productivo usa el par prohibido (verificado en el CSS: sobre `--color-field` solo van paper/ámbar/blanco).

## Apéndice — salida real de `node design/contrast.cjs`

| Par | Pareja | Ratio | Nivel |
|---|---|---|---|
| ink / paper (texto principal) | #17251D on #FFF6E3 | 14.82:1 | AAA |
| ink / white (tarjetas) | #17251D on #FFFFFF | 15.92:1 | AAA |
| ink-soft / paper (apoyo ≥17px) | #3D4A42 on #FFF6E3 | 8.66:1 | AAA |
| ink-soft / white | #3D4A42 on #FFFFFF | 9.31:1 | AAA |
| ink / cream (fondos alternos) | #17251D on #FFEFC9 | 13.98:1 | AAA |
| market-dark / paper (titulares, links) | #0B4A2F on #FFF6E3 | 9.60:1 | AAA |
| market / paper (texto acento) | #146B45 on #FFF6E3 | 6.07:1 | AA |
| price-dark / paper (precio texto normal) | #B33E08 on #FFF6E3 | 5.41:1 | AA |
| price-dark / white | #B33E08 on #FFFFFF | 5.82:1 | AA |
| price / paper (SOLO monto ≥24px) | #E4572E on #FFF6E3 | 3.43:1 | AA large / UI |
| price / white (SOLO monto ≥24px) | #E4572E on #FFFFFF | 3.68:1 | AA large / UI |
| white / market (botón primario) | #FFFFFF on #146B45 | 6.52:1 | AA |
| white / market-dark (primario hover) | #FFFFFF on #0B4A2F | 10.32:1 | AAA |
| ink / amber (botón ámbar hero) | #17251D on #FFC53D | 10.09:1 | AAA |
| ink / amber-bright (gráfico) | #17251D on #F28C28 | 6.49:1 | AA |
| paper / field (titular hero) | #FFF6E3 on #0A5C36 | 7.53:1 | AAA |
| white / field | #FFFFFF on #0A5C36 | 8.09:1 | AAA |
| amber / field (palabra acento hero) | #FFC53D on #0A5C36 | 5.12:1 | AA |
| paper / field-deep (telón oscuro) | #FFF6E3 on #084C2C | 9.39:1 | AAA |
| price / field (PROHIBIDO en texto) | #E4572E on #0A5C36 | 2.20:1 | FAIL |
| guardada: market-dark / market-tint | #0B4A2F on #DCE8DD | 8.17:1 | AAA |
| en curso: warning-ink / warning-tint | #7A4A00 on #FEF3C7 | 6.72:1 | AA |
| juntada: paper / field | #FFF6E3 on #0A5C36 | 7.53:1 | AAA |
| devuelta: price-dark / price-tint | #B33E08 on #FFE3D3 | 4.76:1 | AA |
| juntada (alternativa clara): ink / market-tint | #17251D on #DCE8DD | 12.61:1 | AAA |
| error / paper | #B42318 on #FFF6E3 | 6.12:1 | AA |
| error / white | #B42318 on #FFFFFF | 6.57:1 | AA |
| warning-ink / warning-tint | #7A4A00 on #FEF3C7 | 6.72:1 | AA |
| focus / paper (anillo UI 3px) | #B33E08 on #FFF6E3 | 5.41:1 | AA |
| ink-soft / sand (borde UI) | #3D4A42 on #EAD9AE | 6.66:1 | AA |
| market / white (borde dot "on") | #146B45 on #FFFFFF | 6.52:1 | AA |
