# OFELTA v2 — Auditoría comparativa y sistema visual

**Veredicto de partida:** la v1 tenía un sistema documentado sólido (accesibilidad, Nielsen, microcopy, tokens) pero una **expresión visual genérica**. Esta v2 no reescribe el sistema: le da **piel, escala y motivo propio** al nivel de detalle de las referencias del usuario, sin copiarlas.

Referencias estudiadas en vivo (desktop 1440px y móvil 390px, estilos computados medidos en el navegador): [Genomap](https://genomap.arroz.dev/), [Awanta](https://awanta.arroz.dev/), [Tezeo](https://tezeo.arroz.dev/). No se hereda su naranja, su azul eléctrico, su magenta, ni su costumbre tipográfica por defecto: se adoptan los **principios** (titular enorme con carácter, un color en campo, motivo inseparable del mecanismo, demo dentro del hero, copy corto) y se los traduce al **mercado mayorista peruano**: la bodega, la compra de madrugada, las cajas que se juntan y el precio que baja por tramos.

---

## 1. Auditoría: OFELTA v1 vs. las tres referencias

| Dimensión | Genomap | Awanta | Tezeo | OFELTA v1 (el problema) |
|---|---|---|---|---|
| **Escala/caracter del hero** | Bricolage Grotesque **100 px**, lh 95 px, tracking −3,5 px. El titular *es* el layout | Bricolage **104 px** 800, lh 0,9. Titular de dos líneas a todo ancho útil | Bricolage **145,6 px** 800, lh 134 px. Ocupa medio viewport | Fraunces declarada pero sin escala hero especificada: titular de landing a tamaño “sección”. Nada ocupa la pantalla: hero de dos columnas SaaS estándar |
| **Color** | Campo crema continuo + **un solo acento** (naranja quemado en palabra clave y sendero) | **Campo azul eléctrico a pantalla completa**; secciones alternanazul/crema/oscuro como telones | Crema + tinta, **una palabra** en magenta y subrayado punteado amarillo como firma | Verde `#146B45` tímido: botones y acentos sobre crema. La marca nunca “llena” nada. Paleta correcta pero decorativa, no ambiental |
| **Motivo visual integrado al hero** | Sendero-ADN con nodos de eventos etiquetados y coordenadas — el dibujo **es** el producto | Mano gigante como motivo + teléfono con UI real y montos enormes ($2.140,50) | Hilos punteados que convergen a una wallet de ejemplo + sello circular giratorio | Isotipo de escalones que a tamaño chico se lee como **gráfico de barras**. Sin sistema de ilustración: cero dibujos que expliquen el mecanismo |
| **Demo/mockup en el hero** | El sendero animado con nodos es la demo | Teléfono con la app viva (retiro esperando, botón frenar) | Tarjeta de wallet de ejemplo recibiendo pagos en vivo | Ninguno especificado visualmente: “ejemplo vivo” era una frase en la IA, no una composición |
| **Copy** | “Tu camino es tu prueba.” (5 palabras) + 2 líneas de apoyo | “Tu plata sabe decir «espérate».” + 2 líneas | “Any coin in. Dollars out.” (4 palabras, una en color + subrayado) | Frases correctas y numerosas: explican en vez de afirmar. Sin actitud de mercado, sin una línea memorable |
| **Ritmo desktop** | Campo único, sendero recorre todo el viewport, ticker inferior | Bandas de color por sección, cada sección es un telón completo | Hilos y tarjetas se repiten como sistema; secciones con respiro de cartelera | Secciones espaciadas “con buen criterio” genérico: columna móvil centrada con márgenes muertos en desktop |
| **Microdetalles** | Etiquetas mono con coordenadas (“12°02′S · 77°01′O”), badges “EN STELLAR / VERIFICADO”, ticker | Checks de promesa bajo el CTA, etiquetas de modo, numeración en tarjetas 1-2-3 | Sello circular giratorio, numeración 1–4 en rombos unidos por hilo punteado, subrayado punteado amarillo | Solo chips de estado en la app. En landing: nada. Sin sellos, sin numeración, sin firma visual repetida |

### Por qué la v1 se lee genérica (síntesis honesta)

1. **Escala:** ningún elemento está dimensionado para ser visto a 2 metros. Las referencias ponen el titular a 100–145 px; la v1 lo trataba como un H2 más.
2. **Color sin ambiente:** el verde existía como acento de botón, no como campo. Awanta demuestra que un color de marca a pantalla completa *es* la identidad.
3. **Isotipo equivocado:** escalones = barras. El referente de “precio que baja” era literal y frío; no había mercado, bodega, caja ni madrugada en ninguna parte.
4. **Dibujo ausente:** las tres referencias **explican con el dibujo** (sendero = historial, mano = freno, hilos = converge). La v1 explicaba todo con texto y pedía leer. Para un bodeguero con las manos ocupadas, eso es exactamente el abandono que la propia v1 diagnosticaba.
5. **Copy sin filo:** frases completas y amables. Falta la línea corta con actitud de mercado que se recuerda al cerrar la pestaña.

Lo que la v1 hizo bien y **no se toca**: la disciplina de accesibilidad, Nielsen, microcopy en soles y la regla anti-jerga. La v2 cambia la expresión, no el sistema de uso.

---

## 2. Concepto v2 — “La escalera de la madrugada”

OFELTA sucede a las **3:30 a.m. en el mayorista**: bodegueros que llegan de a pocos, juntan sus pedidos y el precio baja por tramos. Ese momento es el sistema visual entero:

- **El motivo:** una **escalera de etiquetas de precio** colgando del festón de un toldo de mercado, descendiendo de S/52 a S/46 a S/41 mientras bodeguitas se suman por un sendero punteado. No son barras: son **carteles de precio de puesto**, el objeto que el bodeguero lee todos los días.
- **Las etiquetas** son la unidad gráfica repetida en todo el sitio: en el hero explican los tramos, en la app son el precio gigante, en el panel son los montos. Siempre con su argolla y su sombra de tinta.
- **Los sellos:** dos sellos de tinta rotados −6° que recorren la página como ritos visuales: **“SE JUNTÓ · 32 BODEGAS”** (ámbar) y **“FALTAN 4 BODEGAS”** (tinta sobre ámbar). Son badges con trabajo, no decoración.
- **El festón del toldo** (arcos semicirculares) es el divisor de secciones recurrente: el borde inferior de cada telón.
- **La historia por scroll** tiene 5 actos, una idea por vista, mucho aire: ① De a pocos, pagas de más → ② Se juntan, baja el precio → ③ Tu plata está guardada → ④ Recoges tu caja → ⑤ Si no se juntan, te devuelven (rama visible dentro del mecanismo, no escondida en FAQ).

Principio de ilustración (del usuario, textual): **“lo más didáctico posible, que se entienda con solo verlo en vez de leerlo; sin letras pegadas, sin demasiada carga cognitiva, los elementos respiran, bien seccionado, cuenta una historia.”** Cada ilustración de §5 se puede entender sin leer una sola frase: tutorial visual primero, texto que solo nombra.

---

## 3. Paleta v2 (campo pleno, identidad propia)

No se hereda el naranja de Genomap, el azul de Awanta ni el magenta de Tezeo. OFELTA v2 es **verde mercado en campo + papel de afiche + naranja quemado/ámbar de etiqueta de precio.**

| Token | Hex | Rol | Contraste verificado |
|---|---|---|---|
| `--color-field` | `#0A5C36` | **Campo hero y telones**: verde mercado profundo a pantalla completa | papel 7,53:1 · blanco 8,09:1 |
| `--color-field-deep` | `#084C2C` | Pie del hero, bandas oscuras | papel 9,39:1 |
| `--color-paper` | `#FFF6E3` | Papel de afiche (más cálido que v1) | tinta 14,82:1 |
| `--color-white` | `#FFFFFF` | Tarjetas del diagrama sobre papel | — |
| `--color-ink` | `#17251D` | Tinta de afiche: texto, bordes, ilustración | 14,82:1 sobre paper (AAA) |
| `--color-amber` | `#FFC53D` | Etiqueta final, palabra acento sobre field, CTA sobre verde | sobre field 5,12:1 · tinta sobre ámbar 10,09:1 |
| `--color-price` | `#E4572E` | Naranja quemado: precio grande en claro, A del logo | 3,43:1 → **solo ≥24 px** |
| `--color-price-dark` | `#B33E08` | Precio en texto normal sobre claro | 5,41:1 (AA) |
| `--color-amber-bright` | `#F28C28` | Trazo de flecha en ilustraciones | gráfico |
| `--color-toldo-red` | `#C1272D` | Franjas del toldo en ilustraciones | decorativo, nunca texto |
| `--color-error` / warning | `#B42318` / `#7A4A00` sobre `#FEF3C7` | Error / aviso | 6,12:1 / 6,72:1 (AA) |

Reglas nuevas v2: (1) el hero es **campo verde pleno** — nada de crema con acentos; (2) sobre el campo verde, el acento es **ámbar**, nunca el naranja quemado (2,20:1, ilegible); (3) las secciones claras usan papel `#FFF6E3`, nunca blanco clínico como fondo general.

---

## 4. Tipografías v2

| Uso | Familia | Rol y justificación |
|---|---|---|
| **Display landing** | **Anton** (Google Fonts) | Rótulo pintado de mercado: grotesca condensada de afiche mayorista, mayúsculas, presencia de cartel. Se evaluó Bricolage Grotesque y se descartó como default: es la fuente de las tres referencias y daría olor a “template familiar”; Anton, además, tiene acentos y ñ correctos en su subset latino. Se usa **solo en landing**, nunca en la app del bodeguero |
| **UI app + panel + cuerpo landing** | **Nunito** (se conserva de v1) | Legibilidad 45+: altura-x grande, formas abiertas. Cuerpo app 18 px, piso 17 px — **sin cambio** |
| **Etiquetas, sellos, precios-tag, timers** | **IBM Plex Mono** | Voz de boleto/sello de caja: mayúsculas con tracking 0,14 em (“SE JUNTÓ”, “FALTAN 4 BODEGAS”, “CIERRA VIERNES 18:00”) |

Escala display: H1 `clamp(54px, 8.5vw, 124px)`, interlineado 0,98, tracking ~0. H2 de sección: `clamp(38px, 4.6vw, 68px)`. En móvil el H1 nunca baja de 54 px: el carácter no se negocia por espacio, se reacomoda el layout.

---

## 5. Sistema de ilustraciones SVG (la explicación es el dibujo)

Estilo único en los 4 archivos: **trazo de tinta grueso (6–7 px a viewBox de escena), rellenos planos de paleta v2, cero gradientes, cero texto-frase** (solo precios “S/52”, números 1-2-3 y el “S/” diegético). Legibles a 24–48 px en versión spot y escalables a hero sin perder lectura.

1. **[hero-ofelta.svg](../frontend/public/illustrations/hero-ofelta.svg)** (1200×640, sobre campo verde) — *Se entiende sin leer:* sol de madrugada, dos bodeguitas llegando por un sendero punteado con signos “+”, un puesto principal cuyo vendedor baja cajas en escalera mientras tres etiquetas cuelgan cada vez más abajo (**S/52 → S/46 → S/41**), y una bodeguera que ya recoge su caja. Todo el mecanismo en una sola escena.
2. **[mecanismo-ofelta.svg](../frontend/public/illustrations/mecanismo-ofelta.svg)** (1200×560, sobre papel) — *Diagrama en 3 viñetas numeradas:* **1** puestitos que convergen a una caja común · **2** etiquetas que descienden con flecha y contador de bodegas (+1) · **3** el mostrador con check de entrega. Abajo, la **rama de devolución** como franja verde: la caja vuelve con su “S/600” — el “¿y si no se junta?” explicado visualmente, no en una FAQ escondida.
3. **[plata-guardada.svg](../frontend/public/illustrations/plata-guardada.svg)** (480×360) — *Custodia sin palabras:* billetes con “S/” dentro de una caja, protegidos por un escudo con un reloj-candado ámbar: tu plata queda quieta y con tiempo, no se mueve hasta que se junta (o vuelve).
4. **[recojo-ofelta.svg](../frontend/public/illustrations/recojo-ofelta.svg)** (480×360) — *La entrega:* toldo de franjas, mostrador, bodeguera recibiendo su caja con el check verde de “sí, es tuya”.

---

## 6. Landing v2 — specs sección por sección (desktop y móvil)

Ritmo general: **una idea por vista, respiro real** (`--section-pad-y` 72–140 px, `--gutter` hasta 96 px). Nada de columna móvil flotando: en desktop el contenido usa el ancho completo con márgenes de galería.

### S0 · Barra sobre el campo
- Fondo `--color-field`, logo alt (wordmark crema, A ámbar — `logo-ofelta-alt.svg`) a la izquierda.
- Enlaces mono mayúsculas 15 px tracking 0,14 em: *CÓMO BAJA · TU PLATA · RECOGO · PREGUNTAS*.
- CTA píldora ámbar “Guardar mi plaza” (tinta sobre ámbar, 10,09:1), ≥48 px de alto.

### S1 · Hero (campo verde pleno, ≥100 svh)
- **Desktop (≥1024 px):** grilla 12 columnas. Izquierda (7 col): etiqueta mono sobre ámbar “COMPRA GRUPADA — ACEITE, HOY”; H1 Anton `clamp(72px…124px)`: **«JUNTOS BAJA. SOLO, NO.»** con “BAJA” en ámbar; apoyo de **máx. 2 líneas** en Nunito 20 px papel al 90%: *“30 bodegas se juntan. El precio baja de S/52 a S/41. Si no se juntan, vuelve tu plata el viernes.”* CTAs: primario ámbar 64 px “Guardar mi plaza →”, secundario outline papel “Ver cómo baja”.
- **Arte residente:** `hero-ofelta.svg` ocupa la derecha y sangra hasta el borde inferior derecho (5 col, solape con el festón divisor). El sello circular ámbar **“SE JUNTÓ · 32 BODEGAS”** rotado −6° se monta sobre la etiqueta S/41. Debajo de los CTAs, fila de micro-pruebas con check: *En soles, siempre · Con tu huella · Si no se junta, te devuelven*.
- **Demo viva:** las tres etiquetas se asientan una tras otra al cargar (52 → 46 → 41, `motion-tag-settle`) y el contador “faltan X” se actualiza; interacción de repetición al hacer scroll de vuelta. Con `prefers-reduced-motion`, imagen estática en S/41 (el estado final siempre legible en texto).
- **Móvil (<768 px):** H1 56–64 px, apoyo 18 px, CTAs apilados ancho completo (primario 64 px), ilustración a todo el ancho debajo (recorte `preserveAspectRatio="xMidYMid slice"` controlado para no perder las etiquetas), sello reducido a 84 px sobre la última etiqueta. Nada de carruseles ni columnas ocultas.

### S2 · Acto 01 — “De a pocos, pagas de más” (papel)
- Una sola etiqueta de precio gigante **S/52** con tachado ámbar y etiqueta mono “COMPRANDO SOLA”. Titular Anton H2: “De a pocos, pagas de más.” Una línea de apoyo. Número de sección mono “01 — EL PROBLEMA” alineado a la izquierda como rito de lectura.

### S3 · Acto 02 — “Se juntan. Baja. Recoges.” (papel)
- Titular H2 + `mecanismo-ofelta.svg` a todo lo ancho útil (máx. 1200 px, centrado con gutter). El diagrama ya trae numeración 1-2-3 y la rama de devolución: **cero texto explicativo duplicado**; la microcopy de la sección es solo el titular y una línea: “Y si no llegan a 30, tu plata vuelve sola.”

### S4 · Acto 03 — “Tu plata no se suelta hasta que se junte” (cream)
- Split 50/50: izquierda titular + 3 checks con microcopy de miedo respondido (*dónde queda, qué día vuelve, quién lo ve*); derecha `plata-guardada.svg` en spot grande (≥320 px). Fondo cream para descansar del verde del hero.

### S5 · Acto 04 — “El lunes, tu caja” (papel)
- Espejo de S4: `recojo-ofelta.svg` a la izquierda, titular + 2 líneas (punto de recojo, confirmación con check en la app) a la derecha. El festón del toldo abre la sección como divisor.

### S6 · Para distribuidoras y asociaciones (field-deep)
- Telón oscuro corto: “Tu camión sale lleno. Tu pago, seguro.” Pago adelantado garantizado y volumen juntado, en 2 bullets mono. CTA sobrio outline papel.

### S7 · Preguntas con miedo (papel)
- FAQ con las preguntas textuales del bodeguero: *¿Y si no llegamos? · ¿Dónde queda mi plata exactamente? · ¿Necesito saber de tecnología? · ¿Qué pasa si pierdo el celular?* Respuestas de 1–2 líneas, sin tecnicismos. Acordeón simple, targets ≥48 px.

### S8 · Cierre (field, festón superior)
- H1 Anton: “MAÑANA BAJA OTRA VEZ.” + CTA ámbar + nota mono: “SIN INSTALAR NADA · CON TU HUELLA · EN SOLES”. Footer en field-deep con logo alt chico y etiquetas mono.

### Movimiento e interacción (general)
- Una sola coreografía con significado: **la etiqueta cae a su tramo** (`--motion-tag-settle`, overshoot leve) y el sello entra rotado −6° con escala 0,92→1. Nada más se mueve.
- Reveals de sección: *fade + translateY(16px)*, 220 ms. Con `prefers-reduced-motion`, todo estático y el precio final visible en texto.
- Hover en etiquetas del hero: levantan 2 px (sombra de tinta), sin brillos.

---

## 7. Identidad v2 (logos)

- **`logo-ofelta-v2.svg`** (primario sobre claro): isotipo de toldo con tres etiquetas que bajan — la última ámbar — + wordmark Anton en tinta con la A en naranja quemado. A tamaño chico se lee “puesto con precios que bajan”, **no** gráfico de barras: las etiquetas tienen argolla y giro, el festón del toldo las ordena.
- **`logo-ofelta-icon-v2.svg`**: el isotipo solo en azulejo verde (app icon/favicon, mínimo 24 px).
- **`logo-ofelta-alt.svg`** (dirección para campo): lockup completo sobre verde (wordmark crema, A ámbar) para nav y footer del hero. Es la versión que usa la landing sobre el telón verde.

---

## 8. Qué se conserva de v1 (no negociable)

- **App del bodeguero:** Nunito, cuerpo 18 px (piso 17 px), targets ≥48 px y primario 64 px, contraste AA en superficies claras, **cero jerga cripto** (todo en soles), heurísticas de Nielsen mapeadas (visibilidad “faltan 4 bodegas”, prevención por lectura de vuelta, ayuda del campeón) y microcopy de estados de v1. Lo único que cambia en la app es piel: papel `#FFF6E3` y acentos etiqueta/ámbar de esta paleta.
- **IA de pantallas B-01…B-08 y P-01…P-07 de v1 sigue vigente**; la v2 reescribe solo la expresión de la landing y el sistema de ilustración/motivo.
- **Panel asociación:** Nunito + IBM Plex Mono, 16 px mínimo en tablas densas de escritorio.

## 9. Qué debe implementar el agente principal en la landing

1. Importar `tokens-v2.css` (fuentes Anton/Nunito/IBM Plex Mono vía Google Fonts en el `index.html`) y usar los logos `logo-ofelta-v2.svg` / `logo-ofelta-alt.svg` según fondo.
2. Hero en campo `--color-field` a 100 svh con la grilla 7/5 descrita, `hero-ofelta.svg` sangrando al borde, sello “SE JUNTÓ” montado, y la micro-animación de etiquetas (con fallback estático `prefers-reduced-motion`).
3. Secciones S2–S8 en el orden y con los titulares/copy de §6, festón del toldo (`.ofelta-scallop`) como divisor entre telones, y las ilustraciones de `frontend/public/illustrations/` en sus actos (mecanismo a ancho completo en S3; spots ≥320 px en S4/S5).
4. En móvil: H1 ≥54 px, CTAs apilados ancho completo, ilustración hero bajo el texto sin recortar etiquetas S/52→S/41, y targets ≥48 px en todo el FAQ.

*OFELTA v2 — “la escalera de la madrugada”: toldo, cajas que se juntan y etiquetas que bajan. La ilustración explica; el texto solo nombra.*
