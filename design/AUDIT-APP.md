# OFELTA — Auditoría de estados de la app (Iteración 8)

Auditoría visual de la app real (`http://127.0.0.1:5173`, Vite) contra el sistema v3 (`design/tokens.css`, `design/components.css`, Nielsen, microcopy). Severidad Nielsen: 0 sin problema · 1 cosmético · 2 menor · 3 mayor · 4 catástrofe. Cada hallazgo trae el fix exacto para el agente principal (selector/clase, valor o string literal).

## Metodología y evidencia

- **Medio:** Brave del usuario, dev server Vite local. Viewports **1440×900** y **390×844**.
- **Estados capturados sin enviar transacciones:** *sin cuenta* (localStorage demo limpio + recarga → “Crear mi cuenta con huella”), *pedido abierto* y *confirmar con lectura de vuelta* (auth demo sembrada solo con `localStorage.ofelta_demo_ready=1` + `ofelta_bodega`, sin fondear la cuenta y **sin tocar “Sí, guardar mi plaza”**), y *vacío* de Mis pedidos (visible en todas las capturas de app).
- **No capturados, con razón:** *listo/plaza guardada* requiere un commit on-chain — no se ejecutó ninguno en esta auditoría, queda pendiente hasta que el principal lo capture en su propia demo. *Error de registro* requiere disparar WebAuthn (prompt del SO) o fondear la cuenta demo (transacción Friendbot): no se provocó; el copy se audita desde el código (`doRegisterPasskey` catch en `App.tsx`).
- Capturas en `design/screenshots/`: `app-sin-cuenta-390.png`, `app-pedido-1440.png`, `app-confirmar-1440.png`, `app-confirmar-390.png`, `landing-mobile-390-vcurrent.png`.
- Mediciones por DOM: primario de confirmar = **64 px** exactos en móvil; `scrollWidth` 375 < 390 (sin overflow horizontal hoy); `summary` de FAQ = **48 px** (el hallazgo F-07 de la auditoría anterior ya está corregido en producción).

## Hallazgos

### A-01 · Los montos de la lectura de vuelta no reconcilian — Sev. 3

- **Evidencia:** `app-confirmar-390.png` / `app-confirmar-1440.png`. La lectura dice: *“S/105.84 guardados hoy · Si el precio baja a S/42, te devuelven S/23…”*. Pero 2 cajas a S/42 = S/84, y 105,84 − 84 = **21,84**, no 23. Cada monto está redondeado con criterio distinto (`solesExact` para el depósito, `soles` entero para precio y devolución) y la cuenta no cierra frente al usuario. Para un bodeguero que calcula mental al instante, esto se lee como error o engaño (Nielsen #2/#5, prevención de errores).
- **Fix exacto (en `App.tsx`, bloque `.readback`):** usar `solesExact()` en los tres montos de la lectura de vuelta, para que el string resultante sea literalmente: *“Si el precio baja a S/41,58, te devuelven S/22,68 el {deadlineText}…”* — esperar formato con punto decimal como hoy (`S/105.84`), es decir `S/41.58` y `S/22.68`. Alternativa aceptable: redondear también el depósito a entero (`S/106`) en depósito, precio y devolución. Lo que no puede quedar es la mezcla actual.

### A-02 · Doble punto al final de la fecha en la lectura de vuelta — Sev. 1

- **Evidencia:** *“…el Sábado, 12 dic., 11:53 p. m.. Si no se junta…”* (capturas de confirmar). `fmtDeadline` termina en “p. m.” y la plantilla añade otro punto.
- **Fix exacto:** en el string de `.readback .note`, cambiar `el ${deadlineText}.` por `el ${deadlineText.replace(/\.$/, '')}.`.

### A-03 · La bodega viene prellenada con un nombre ajeno — Sev. 2

- **Evidencia:** usuario nuevo (sin localStorage) ve el input con “Bodega Quispe” ya escrito (`app-sin-cuenta-390.png`). Es el default de `useState(... || "Bodega Quispe")`: para cualquier bodeguero real es el negocio de otro, y puede confirmar una plaza con nombre equivocado.
- **Fix exacto:** default `""` (solo `localStorage.getItem("ofelta_bodega") || ""`), mantener `placeholder="Ej. Bodega Quispe"`, y deshabilitar el primario de cuenta con `disabled={!bodega.trim()}` o error al tocar: *“Escribe el nombre de tu bodega”*.

### A-04 · Cableado de cabecera móvil y logo v1 — Sev. 1

- **Evidencia:** `.app-head` mide 116 px de alto en móvil porque el chip “Sin cuenta aún” baja a una segunda fila como pastilla huérfana (`app-sin-cuenta-390.png`); la imagen de logo es `/logo-ofelta-icon.svg` (v1, ilegible a 40 px).
- **Fix exacto:** en CSS, `@media (max-width:640px){ .app-head{flex-wrap:wrap} .chip-ok{white-space:nowrap} }` y en `App.tsx` cambiar el `src` del logo del header a `/logo-ofelta-icon-v2.svg`.

### A-05 · Dos botones primarios verdes compiten sin cuenta — Sev. 2

- **Evidencia:** estado sin cuenta muestra dos `.btn-primary` verdes de 74 px (alto por wrap a 2 líneas del texto de 20 px): “Crear mi cuenta con huella” (tarjeta 1) y “Primero crea tu cuenta con huella” (tarjeta 2 del pedido). Contradice la regla del sistema “una acción primaria por pantalla” y sugiere que el segundo también avanza.
- **Fix exacto:** cuando `!auth`, el botón del pedido pasa a `btn-ghost block` (mismo texto, mismo alto mínimo 48 px); solo vuelve a `.btn-primary` con cuenta creada. Selector: clase condicional en el botón de la tarjeta “2 · Pedido abierto”.

### A-06 · El fallback de precio no se declara en Confirmar — Sev. 2

- **Evidencia:** la tarjeta de pedido sí muestra “Precio de prueba — se actualiza al conectar.” cuando Reflector no responde (`app-pedido-1440.png`, corrección ya integrada), pero la lectura de vuelta de Confirmar no lleva ningún aviso y promete montos derivados de ese fallback como cifras exactas.
- **Fix exacto:** dentro de `.readback`, tras la nota de devolución, agregar condicional: `{rate.source === "demo" && <div className="note">Precio de prueba — se actualiza al conectar.</div>}`.

### A-07 · Panel técnico visible en superficie de bodeguero — Sev. 2

- **Evidencia:** `.dev-panel` (contrato, cuenta demo, fuente de la orden) se renderiza siempre al final de la columna lateral (`app-confirmar-1440.png`). En demo de hackathon es útil; en producción viola la regla cero-jerga.
- **Fix exacto:** envolver el bloque en `{import.meta.env.DEV && (<div className="dev-panel">…</div>)}` en `App.tsx`.

### A-08 · Tres escalas del mismo pedido demo conviven — Sev. 2

- **Evidencia:** landing anuncia 20 bodegas (hero y widget), el sello HTML del hero dice “32 BODEGAS”, y la orden leída de testnet usa tramos 2/4/6 (la app muestra “Faltan 5 para el mejor precio” con 1 dentro). El propio dev-panel ya lo confiesa (“tramos 2/4/6; la landing muestra un ejemplo 5/12/20”), pero las superficies del bodeguero no.
- **Fix exacto:** (1) texto del sello en `LandingV2.tsx`: `32 BODEGAS` → `20 BODEGAS`; (2) alinear la orden demo a tramos 5/12/20 al momento de crearla/seedearla (parámetros `tier*Min` en la orden demo); mientras tanto, el widget de la landing debe rotularse “Ejemplo” en su etiqueta (`Pedido de hoy · Aceite 1L` → `Ejemplo · Aceite 1L`).

### A-09 · Copy de error de registro menciona el modo demo (leído en código, no capturado) — Sev. 1

- **Evidencia:** `doRegisterPasskey` catch en `App.tsx` fija el string *“No se creó la cuenta. Toca otra vez — o usa el modo demo de abajo. Tu plata no se movió.”* La primera mitad es microcopy correcta (culpa al sistema, siguiente paso); la mención al modo demo es interna y no debe llegar a producción.
- **Fix exacto:** string de producción *“No se creó la cuenta. Toca otra vez — tu plata no se movió.”*, y dejar la variante con demo solo bajo `import.meta.env.DEV`.

### Verificado correcto (sin hallazgo)

- Botón primario de Confirmar: **64 px** medidos en móvil y desktop.
- Sin overflow horizontal a 390 px (`scrollWidth` 375) — el hallazgo F-04 de la auditoría anterior está resuelto en la implementación actual.
- `summary` de FAQ: **48 px** medidos — F-07 anterior resuelto.
- Eyebrow del hero en móvil: una línea (“COMPRA GRUPADA · HOY”) — F-08 anterior resuelto.
- Nota de fallback de precio (“Precio de prueba — se actualiza al conectar.”) visible en la tarjeta de pedido — F-06 anterior resuelto ahí (falta solo en Confirmar: A-06).
- Lectura de vuelta presente y completa (bodega, producto, cantidad, monto, consecuencia con fecha) antes del toque final: cumple Nielsen #1/#5 en estructura; el problema es solo la aritmética de A-01.

## Pendientes declarados (no capturados en esta auditoría)

- **Estado “listo” (plaza guardada):** requiere ejecutar un commit; no se hizo por instrucción de no transaccionar. Capturar en la próxima demo del principal con cuenta demo ya fondeada.
- **Estado error de registro:** requiere disparar WebAuthn y cancelarlo en el prompt del SO; el copy fue auditado desde código (A-09).
- **Pasada a 200% de zoom y lector de pantalla:** ejecutada en la Iteración 12 (ver sección siguiente); el lector de pantalla real (NVDA/VoiceOver) sigue pendiente.

---

## Iteración 12 — Accesibilidad: zoom 200% y reduced-motion (ejecutada)

**Método:** Brave del usuario contra `http://127.0.0.1:5173`. Zoom 200% emulado con viewport CSS de **720×450** (1440/2) — mismo layout que produce el zoom del navegador. Reduced-motion emulado con `emulateMedia({reducedMotion:'reduce'})` + recarga, verificado por DOM (`matchMedia('(prefers-reduced-motion: reduce)').matches === true`). Capturas: `landing-zoom720.png`, `app-zoom720.png`, `hero-reduced-motion-700.png` (SVG abierto como documento, con la preferencia activa desde el primer frame).

**Zoom 200% (viewport efectivo 720 px):**
- Landing: pasa a una columna (breakpoint 1024), H1 medido **61,2 px**, sin overflow horizontal (`scrollWidth` 705 < 720). Eyebrow en una línea, CTAs en fila sin cortarse. **Sin hallazgos.**
- App: columna única de 480 px centrada (margen lateral ~120 px por lado a 720 px — comportamiento responsive correcto a zoom, no defecto); primario medido **64 px**; chip de cuenta en una línea. **Sin hallazgos nuevos.**
- Nota: a 720 px la ilustración del hero queda bajo el pliegue (esperado: es material de scroll, no contenido crítico) y el texto de sus etiquetas rinde ≈24 px (672 px de render × 36/1000) — sobre el piso de 20 px.

**Reduced-motion:**
- App/landing HTML: `transitionDuration` computada de `.btn-amber` = **`0s, 0s`** (los tokens anulan `--motion-fast`/`--motion-panel` bajo la media query). `matchMedia` confirma la preferencia activa.
- SVG del hero (documento propio): `getAnimations()` sobre las tres etiquetas = **[0, 0, 0]** y opacidad computada de la etiqueta 3 = **1** a los 350 ms de cargar — la animación interna se anula y el estado final se ve desde el primer frame (`hero-reduced-motion-700.png`).

**Hallazgo A-11 (sev. 2) — el widget demo de la landing sigue animando contenido bajo reduced-motion:** el `PriceDemo`/`LandingPriceWidget` actualiza el precio y anuncia por `aria-live` cada 2,4 s sin consultar la preferencia; para lectores de pantalla es una interrupción periódica aunque no haya movimiento visual. **Fix exacto:** en el `useEffect` del widget, salir temprano si `window.matchMedia('(prefers-reduced-motion: reduce)').matches` y dejar el estado final estático (20 bodegas, S/41); el botón “+1 bodega” puede seguir funcionando por toque manual.

**No verificado (declarado):** lector de pantalla real (NVDA/VoiceOver) en app y landing; zoom 200% sobre el *panel* (no construido); comportamiento del prompt WebAuthn con zoom/reduced-motion activos (depende del SO, fuera de la página).

---

## Iteración 9 — Spec exacta de los estados “listo” y “error” (sin capturar: requieren commit / WebAuthn)

El principal verificó en navegador que la lectura de vuelta ya reconcilia (`S/105.84 guardados hoy · Si el precio baja a S/41.58, te devuelven S/22.68 el Sábado, 12 dic., 11:53 p. m.`, sin doble punto). Estos dos estados no se capturaron acá por instrucción (no ejecutar commits nuevos; el error de registro exige disparar el prompt WebAuthn del SO). Lo siguiente es la **spec cerrada** para implementarlos/capturarlos sin inventar nada — todo valor sale del código actual de `App.tsx`/`app.css` salvo donde se marca **cambio**.

### Estado LISTO — “Plaza guardada ✓”

**Layout**

| Elemento | Desktop (≥1024 px) | Móvil (<1024 px) |
|---|---|---|
| Contenedor | `section.card.screen-card` en la columna principal del grid 2 columnas (1fr + 380 px); ancho medido en captura de Confirmar: **660 px** | Tarjeta a todo el ancho de `.app-col` (390 − 2×20 px de padding = 350 px) |
| Orden en pantalla | 1° tarjeta “1 · Tu bodega” (si aplica) → 2° tarjeta de éxito → lateral: Mis pedidos + dev-panel | Cuenta → éxito → Mis pedidos (scroll) |
| Check | SVG inline **96×96 px**: círculo `--color-market` r=44, path `M28 50 l14 14 26-30` blanco, `stroke-width=9`, linecap/linejoin round | Idéntico, 96×96 px centrado |
| Frase de estado | Nunito **20 px / 900**, centrada, margen superior 12 px | Idéntica; wrap a 2–3 líneas permitido |
| Nota | `.note` 17 px, `--color-ink-soft`, centrada | Idéntica |
| Acción única | `btn-ghost block` “Ver el pedido” (mín. **48 px** de alto) | Idéntica, ancho completo |
| Accesibilidad | `aria-live="polite"` en la sección: el lector anuncia la frase completa sin navegar | Ídem |

**Copy literal (plantilla actual del código):**

- Frase: `Plaza guardada ✓ · Entraron {n} bodegas · Cierra el {deadlineText}` — p. ej. “Plaza guardada ✓ · Entraron 2 bodegas · Cierra el Sábado, 12 dic., 11:53 p. m.”
- Nota: “Te avisamos acá mismo cuando se junte el pedido o te devolvamos la plata.”
- Botón: “Ver el pedido” → vuelve al paso “pedido” (sin perder la plaza ya guardada).

**Jerarquía:** el check (96 px) es el único héroe; la frase es el segundo nivel; no hay precio gigante en esta pantalla (el monto ya se leyó en Confirmar). Ningún elemento técnico visible en la superficie del bodeguero (hash/tx solo en dev-panel).

**Criterios de aceptación verificables en captura (1440 y 390):**
1. Check circular verde de 96×96 px centrado, sin recortes.
2. La frase contiene ✓, conteo de bodegas y fecha con día+hora; el conteo **coincide** con los dots rellenos de la tarjeta de pedido al volver (“Ver el pedido”). Ojo: el código actual calcula `{count + commits.length}` — si `readOrder` posterior al commit ya incluye la plaza nueva, la frase sobrecuenta en 1: verificar contra los dots y, si difiere, cambiar a solo `{count}`.
3. Único botón visible en la tarjeta: ghost “Ver el pedido” de ≥48 px.
4. Sin scroll horizontal (`scrollWidth ≤ innerWidth` a 390 px) y sin términos wallet/hash/USDC en la tarjeta.

### Estado ERROR — alerta sobre las tarjetas

**Layout**

| Elemento | Desktop (≥1024 px) | Móvil (<1024 px) |
|---|---|---|
| Contenedor | `div.alert-error[role="alert"]` **sobre** el grid de 2 columnas, ancho de `.app-col` (1120 px) | Mismo lugar, ancho de columna 350 px; debe verse **sin scroll** al aparecer (está antes de las tarjetas) |
| Caja | Fondo `--color-error-tint` `#FDECEA`, texto `--color-error` `#B42318`, radio **16 px**, padding **16 px**, peso 800, margen inferior 16 px | Idéntico |
| Tipografía | Hereda cuerpo 18 px (≥17 px ✓); contraste 6,12:1 (paper) / 6,57:1 (white) por `contrast.cjs` | Idéntica |

**Copy literal por sitio de fallo (strings actuales del código):**

| Disparo | String exacto |
|---|---|
| Registro passkey cancelado/fallido | “No se creó la cuenta. Toca otra vez — o usa el modo demo de abajo. Tu plata no se movió.” → **cambio A-09:** en producción quitar la cláusula demo: “No se creó la cuenta. Toca otra vez — tu plata no se movió.” |
| Preparar cuenta demo falló | “No se pudo preparar la cuenta demo. Toca otra vez.” |
| Guardar plaza falló | “No se guardó. Toca otra vez — tu plata no se movió.” |

**Jerarquía:** la alerta es el único elemento rojo de la pantalla y va **antes** que cualquier tarjeta; el botón que falló queda en su sitio (no se mueve ni se redibuja) para que el reintento sea el mismo gesto. Debajo de la alerta no se muestra ningún detalle técnico al bodeguero.

**Hallazgo asociado A-10 (sev. 2):** la lista `.log` bajo el input de la bodega imprime mensajes crudos del error (p. ej. el `e.message` de WebAuthn) en la misma superficie. **Fix exacto:** en producción no renderizar `ul.log` — envolver en `{import.meta.env.DEV && <ul className="log">…</ul>}` o sanear cada entrada al string de usuario equivalente (los tres de la tabla). Aceptación: provocar cancelación del prompt en la demo del principal vía DEV y confirmar que la única superficie visible es la alerta; en build de producción la lista no existe en el DOM.

**Criterios de aceptación verificables en captura (1440 y 390):**
1. Alerta visible sin scroll en móvil; texto envuelve en ≤3 líneas a 390 px sin cortarse.
2. Ningún código, hash, dirección ni mensaje de excepción crudo fuera del dev-panel (y en producción, ni ahí).
3. El botón que falló sigue habilitado (salvo durante el envío, donde dice “Guardando…”/opacidad .55) y el reintento es el mismo toque.

### Spot de vacío — `vacio-ofelta.svg`

`frontend/public/illustrations/vacio-ofelta.svg` (480×360): toldo de franjas del que cuelga una etiqueta en blanco y una **caja abierta y vacía** con interior punteado; mismo trazo (tinta 6–7 px) y paleta v2/v3. Verificado a 320 px (se lee “puesto sin mercadería”) y a 96 px (silueta toldo+caja reconocible; la etiqueta se funde con el festón, aceptable a ese tamaño — evidencia en `design/screenshots/vacio-320.png` y `vacio-96.png`).

Integración especificada para “Mis pedidos” vacío: imagen de **120×90 px** centrada sobre el texto actual, estructura `<div class="empty-state">{img}<p>…</p></div>` con el copy vigente: “Todavía no guardaste ninguna plaza. Cuando lo hagas, aparece acá con su estado en palabras simples.” Aceptación: a 390 px la imagen no desborda la tarjeta (350 px útiles) y el texto sigue en 17 px.

---

## Iteración 13 — Auditoría del estado “listo” real (`qa-app-listo-1440.png`)

Estado capturado por el agente principal tras un commit demo real on-chain (hash visible solo en el panel técnico, como corresponde). La captura recibida es un recorte de 1403×744 px centrado en la tarjeta de éxito y la columna lateral; los criterios de la spec de Iteración 9 se contrastan contra ella, declarando al final lo que este recorte **no** permite verificar.

**Conforme a spec:** check verde circular centrado (diámetro ≈88–96 px a esta escala de captura, dentro de la tolerancia de la spec de 96 px); frase de estado completa en una sola lectura (“Plaza guardada ✓ · Entraron 5 bodegas · Cierra el Sábado, 12 dic., 11:53 p. m.”) sin doble punto; nota de aviso debajo; único botón de la tarjeta = ghost “Ver el pedido” a todo el ancho; entrada en “Mis pedidos” con avatar, “2 cajas · S/105.84 guardados · Plaza guardada ✓”; ningún término wallet/hash/USDC en la superficie del bodeguero (todo eso vive solo en el dev-panel).

### Hallazgos

**L-01 (sev. 3) — El conteo de la frase no coincide con la orden real.** La frase dice “Entraron **5 bodegas**”, pero la orden on-chain del demo tiene exactamente **1 participante** al momento de la captura anterior al commit (la cuenta demo) y el commit recién hecho es de esa misma cuenta: bodegas distintas = 2 como máximo, no 5. El código compone el número como `{count + commits.length}` (participantes leídos de la cadena **más** commits locales de la sesión), así que cada commit repetido de la misma bodega infla el conteo como si fueran bodegas nuevas — exactamente el criterio de aceptación nº 2 de la spec de Iteración 9 (“el conteo coincide con los dots rellenos”). Además, si tras el commit `readOrder` refresca y ya incluye a la cuenta, el `+ commits.length` la cuenta dos veces. **Fix exacto:** en `App.tsx`, frase de éxito con solo `{count}` (participantes únicos leídos de la cadena tras el refresh): `Plaza guardada ✓ · Entraron {count} bodegas · Cierra el {deadlineText}`. Aceptación: el número de la frase = puntos rellenos visibles al volver con “Ver el pedido”, en la misma captura.

**L-02 (sev. 2) — La nota de aviso hereda el estilo del titular.** En la captura, “Te avisamos acá mismo cuando se junte el pedido o te devolvamos la plata.” se renderiza al mismo peso/tamaño que la frase principal (20 px/900, tinta), porque `.success-check p` (0,1,1) gana a `.note` (0,1,0). La spec pedía nota subordinada (17 px, `--color-ink-soft`, peso normal). **Fix exacto (CSS):** agregar `.success-check p.note { font-size: 17px; font-weight: 600; color: var(--color-ink-soft); }` en `app.css`, después de la regla `.success-check p`.

**L-03 (sev. 2) — Los logs de fondeo con jerga quedaron a la vista sobre la tarjeta de éxito.** Sobre la tarjeta de éxito se ven cuatro líneas cream: “Consiguiendo XLM de prueba…”, “Abriendo espacio para dólares de prueba…”, “Cambiando XLM por dólares de prueba en la red…” y “Cuenta lista. Ya puedes guardar tu plaza.” Son el `.log` de la tarjeta de cuenta (hallazgo A-10 de la iteración anterior, aún visible en este estado). “XLM/dólares” en superficie del bodeguero viola la regla cero-jerga. **Fix exacto:** el de A-10 — no renderizar `ul.log` fuera de DEV (`{import.meta.env.DEV && …}`), o sanear los textos de `fundDemoAccount` a “Preparando tu cuenta de prueba…”.

**L-04 (sev. 1) — El éxito no nombra el monto guardado.** La frase de estado dice bodegas y cierre, pero no cuánto quedó guardado; el monto (“S/105.84 guardados”) solo se lee en la fila de Mis pedidos. La spec pedía frase completa con estado; el monto es parte del estado que el bodeguero quiere confirmar de un vistazo. **Fix exacto (copy):** cambiar la frase a `Plaza guardada ✓ · {solesExact(depositPen)} guardados · Cierra el {deadlineText}` y mover el conteo a la nota: “Somos {count} bodegas en el pedido. Te avisamos acá cuando se junte o te devolvamos la plata.” (aplicar junto con L-01 para no duplicar números).

**No verificable desde esta captura (declarado):** el recorte no muestra la cabecera de la app ni el ancho completo a 1440 (no se puede medir el check en px CSS exactos ni confirmar el grid 2 columnas completo), ni el estado en móvil (sin scroll/alerta: no aplica acá). La captura móvil del estado listo sigue pendiente para el principal; el criterio “sin scroll horizontal” sí se verificó en la Iteración 12 (`scrollWidth` 375 < 390 en confirmar).
