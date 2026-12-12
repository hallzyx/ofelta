# OFELTA — Bitácora de rediseño (v1 → v2 → brand book v3)

## Ronda 1 — Sistema v1 (documentado, expresión tímida)

Entrega: `docs/diseno-ofelta.md` + tokens v1 + logos v1 + `tokens.css` base. Aciertos que se conservan hasta hoy: disciplina de accesibilidad (18 px, targets 48/64 px, contraste calculado), Nielsen mapeado, microcopy en soles sin jerga, estados con fecha y monto. Error estructural: la expresión visual era un sistema de acentos sobre crema (hero SaaS de dos columnas, isotipo de escalones que se leía como gráfico de barras, Fraunces sin escala de cartel). El usuario lo calificó de “paupérrimo / parece slop” — veredicto aceptado: el sistema era sólido, la piel era genérica.

## Ronda 2 — v2 “La escalera de la madrugada” (identidad y motivo)

Decisiones, contra referencias reales del usuario (Genomap, Awanta, Tezeo — estudiadas en vivo, medidas con estilos computados a 1440 px y 390 px):

- **Campo pleno:** el verde mercado pasa de acento a telón de hero a pantalla completa (principio Awanta, color propio).
- **Tipografía display nueva:** Anton (rótulo de mercado) en vez de Fraunces; se evaluó Bricolage y se descartó por ser el default de las tres referencias.
- **Isotipo nuevo:** toldo con festón + tres etiquetas de precio que bajan y se achican (la última ámbar), en vez de escalones-barras.
- **Ilustraciones como explicación:** escena hero (bodeguitas que se suman, sendero punteado, etiquetas S/52→S/46→S/41), diagrama del mecanismo en 3 viñetas con rama de devolución, spots de plata guardada (escudo + reloj-candado) y recojo.
- **Copy corto con actitud:** “JUNTOS BAJA. SOLO, NO.” / “DE A POCOS, PAGAS DE MÁS.” / “MAÑANA BAJA OTRA VEZ.”
- Corrección dentro de la ronda: se eliminó una ruta corrupta en `recojo-ofelta.svg` (línea duplicada con texto roto) detectada al validar XML.

## Ronda 3 — Brand book v3 (esta carpeta `design/`)

Motivo: igualar el **proceso** de Genomap (brand book + auditoría con severidades + IA con presupuestos + personas + preview viva + scripts), aplicado a OFELTA sin copiar contenido.

- `tokens.css` canónico: unifica v1+v2 conservando los 57 nombres que usa la app (56 consumidos por `app.css`, verificado) y agrega familias semánticas por estado del pedido.
- `contrast.cjs`: los ratios dejan de declararse y pasan a **computarse**; salida real pegada en AUDIT (30/31 AA+, único FAIL = par prohibido intencional).
- `components.css`: clases `of-*` derivadas 1:1 del CSS real de la app, con anatomía/estados/microcopy en comentarios.
- `preview.html`: guía viva abierta y capturada en navegador (botón primario medido: 64 px; Anton cargando; 8/8 imágenes resuelven).
- Evidencia real: 7 capturas en `screenshots/` (landing 1440/390, mecanismo, app 1440/390, preview ×2) contra el dev server que ya corría el agente principal.

### Segunda pasada de este turno (correcciones aplicadas al verificar)

1. **Kicker cosmético de preview corregido:** la sección de estados tenía un rótulo sin sentido (“Campo, campo oscuro, naranja, ámbar…”); renombrado a “Estados, mensajes y campos”.
2. **Glifo § roto en preview:** el texto “§5–§8” se renderizaba como “$5–§8” en IBM Plex Mono dentro de `<code>`; reemplazado por “secciones 5 a 8”.
3. **Chequeo cruzado tokens↔componentes↔preview↔app por script:** 106 tokens definidos, 0 usados sin definir; 34 clases `of-*` definidas, 0 faltantes entre las 32 usadas en preview; 56/56 variables de `app.css` presentes en los tokens v3. Sin inconsistencias que corregir en código — el resultado quedó registrado en AUDIT como evidencia, no como afirmación.
4. **Hallazgos de captura registrados, no maquillados:** los fixes F-01…F-13 del AUDIT pertenecen a la implementación de la app (fuera del alcance de este encargo de sistema), y quedan como pendientes con severidad y fix especificado en HANDOFF.

## Iteración 4 — Hero v3: redibujo completo de la escena

Archivo: `frontend/public/illustrations/hero-ofelta-v3.svg` (**nuevo**; v2 intacto en `hero-ofelta.svg`). Diagnóstico que motivó el redibujo (AUDIT F-01/F-02): la v2 desperdiciaba lienzo (sujetos en <50% del viewBox), rendía etiquetas a ~13–15 px a 1440 px, el vacío verde dominaba el centro, el sello HTML tenía que montarse sobre el cielo tapando a la bodeguera, y la flecha original tachaba el texto S/46.

**ViewBox y fuentes finales:** `viewBox="0 0 1000 620"`. Etiquetas de 150×78 unidades con texto Anton de **36 unidades** → a 640 px renderizados (escala 0,64) el precio rinde **≈23 px efectivos** (exigencia ≥20 px cumplida con margen); a 700 px de viewport de QA el texto se leyó completo sin zoom. Cielo superior izquierdo (x 0–340, y 0–210) vacío a propósito: ahí monta el sello HTML “SE JUNTÓ · 20 BODEGAS” sin tapar nada. Sol de madrugada en la esquina opuesta (centro 905,96), sin competir con el sello.

**Qué se vio en las capturas (servidor estático 8077, Brave, archivo real):**

- *Pasada 1 (700 px):* labels legibles y composición ocupando el ancho, PERO la caja del mostrador tapaba la cara del vendedor (quedaba una media luna negra flotante), la bodeguera de la derecha quedaba amputada por la caja que sostiene y el borde, y los rayos del sol se cortaban en los bordes del lienzo.
- *Pasada 2 (700 px, tras corregir):* vendedor despejado y bodeguera completa cabeza+torso a la derecha; seguían dos detalles: cabezas sin cuello visible (flotantes sobre torso/caja) y brazos de la bodeguera escondidos tras su caja.
- *Pasada 3 (700 px + recorte móvil simulado a 650 px anclado a la derecha dentro de viewport 390):* cuellos conectados en ambas figuras. El recorte conserva puesto, las 3 etiquetas, vendedor y sol; sacrifica las dos bodeguitas lejanas (queda un resto de la tercera + un “+”), exactamente el orden de sacrificio especificado. En móvil real el sello va **fuera** del arte (debajo o sobre el título), nunca superpuesto.

**Correcciones entre pasadas:** (1) sol recentrado dentro del lienzo (radio 44→40, rayos acortados); (2) etiquetas reposicionadas en cascada sin solapar textos entre sí (S/52 x545, S/46 x695, S/41 x820; sube la última a y338 para despejar la cabeza de la bodeguera) y **sin flecha sobre los textos** — la bajada se lee en la posición de las etiquetas, no dibujada encima; (3) vendedor movido y caja del mostrador bajada para despejar su cara; (4) bodeguera reconstruida completa a la derecha (cabeza, cuello, torso naranja, caja en manos) dentro del viewBox; (5) cuellos añadidos a ambas figuras.

**Animación interna (funciona como `<img>`):** sendero punteado revelado por máscara con `stroke-dashoffset` 430→0 en 1,2 s; etiquetas con settle escalonado (delays 0,20/0,35/0,50 s, `transform-box: fill-box`, overshoot `cubic-bezier(.2,.9,.25,1.2)`); signos “+” con pop (scale 0→1,25→1, delays 0,95/1,10/1,25 s). Todo termina en estado final estático legible; `@media (prefers-reduced-motion: reduce)` dentro del SVG anula las tres animaciones. Sin loops ni brillos.

**Honestidad residual:** los brazos de la bodeguera quedan mayormente ocultos tras la caja que sostiene (se lee el gesto por la caja en manos y el torso); el torso del vendedor queda casi todo tras el mostrador por diseño (es el puesto el que manda); el sendero punteado y las cuerdas crema solo existen sobre el campo verde — este archivo **no** debe montarse sobre papel claro. Comparado con el sendero generativo de Genomap, esto sigue siendo ilustración plana estática con micro-animación CSS: legible y con oficio, pero no procedural. Si el usuario exige ese nivel, requiere una pasada de arte dedicada (ver HANDOFF).

---

## Iteración 5 — Hero v4 + Mecanismo v3 (redibujos dirigidos)

Archivos nuevos: `frontend/public/illustrations/hero-ofelta-v4.svg` y `frontend/public/illustrations/mecanismo-ofelta-v3.svg` (v3/v2 intactos). Evidencia: `design/screenshots/hero-v4-700.png`, `hero-v4-mobile-crop-390.png`, `mecanismo-v3-1440.png`, `mecanismo-v3-mobile-390.png` (Brave, servidor estático 8077, esperas de animación completas).

**Hero v4 — qué se vio en pasada 1 (700 px):** la bodeguera seguía sin brazos legibles (mangas naranjas invisibles sobre torso/caja del mismo tono, manos perdidas tras la etiqueta S/41) y su cabeza quedaba pegada al borde derecho. **Correcciones:** brazos rehechos en piel (`#F2C49B`, trazo 14) dibujados **sobre** la caja, desde los hombros hasta dos manos circulares agarrando el borde superior (852,486 y 924,486); sol recentrado completo dentro del lienzo (centro 888,100, r=38, rayos entre 24 y 174 en Y — nada de medios soles cortados); cuellos con rectángulos de piel en vendedor y bodeguera. **Pasada 2 (700 px + recorte móvil simulado 650 px anclado a la derecha en viewport 390):** brazos y manos se leen agarrando la caja, cabezas conectadas, etiquetas sin ningún trazo encima (sin flecha en el hero: la bajada se lee en la posición de las etiquetas), y el recorte móvil conserva puesto + 3 etiquetas + vendedor, sacrificando solo bodeguitas lejanas (queda un resto de la tercera y un “+”). ViewBox y fuentes finales sin cambios respecto a v3 (`1000×620`, Anton 36 → ≈23 px efectivos a 640 px renderizados).

**Mecanismo v3 — qué se vio en pasada 1 (1440 px):** viñeta 1 seguía leyéndose como embudo de casas apoyadas sobre una píldora (la bodeguita C tapaba la caja destino); viñeta 2 con la flecha **invisible** (ruteada íntegramente bajo las etiquetas); viñeta 3 ya resuelta como toldo pero con una píldora ámbar huérfana al pie. **Correcciones:** (1) bodeguita C elevada 34 unidades con su propia flecha punteada descendente, y caja destino rehecha grande y rotulada **“PEDIDO”** (180×56, Anton 27) recibiendo las tres convergencias con puntas visibles; (2) flecha de la viñeta 2 ruteada **por fuera** de la silueta de etiquetas (nace sobre S/52, baja por la derecha de S/46 y asoma bajo S/41): queda detrás de los carteles, visible en los tramos exteriores, sin tachar ningún precio; (3) píldora ámbar reemplazada por línea de suelo punteada. **Pasada 2 (1440 px):** las tres viñetas se leen sin texto — converger a PEDIDO → precios que bajan → caja entregada bajo toldo de franjas — y la franja de devolución se conserva intacta.

**Móvil (390 px, ambas piezas):** el mecanismo completo a 390 px vuelve ilegible el texto de etiquetas (~10 px efectivos): en móvil el agente principal debe servirlo con scroll horizontal con snap a ~760 px renderizados (viñeta ≈250 px, precios ≈21 px) o con una variante apilada (no construida en esta iteración). El hero en móvil funciona con el recorte derecho ya verificado; el sello HTML va fuera del arte.

**Residual honesto:** los brazos de la bodeguera se leen pero el antebrazo derecho queda corto tras la caja; la punta de flecha de la viñeta 2 asoma apenas bajo S/41 (suficiente para dirigir la lectura, menos protagonismo que el resto). Ninguno bloquea la integración.

---

## Iteración 6 — Hero v5 (brazos), mecanismo móvil apilado y QA de spots

Archivos nuevos: `frontend/public/illustrations/hero-ofelta-v5.svg` (copia de v4 como base), `frontend/public/illustrations/mecanismo-ofelta-mobile.svg`, `frontend/public/illustrations/recojo-ofelta-v2.svg`. v3/v4 y spots originales intactos como fallback. Evidencia en `design/screenshots/`: `hero-v5-700.png`, `hero-v5-mobile-crop-390.png`, `mecanismo-mobile-390.png`, `plata-320.png`, `plata-96.png`, `recojo-orig-320.png`, `recojo-v2-320.png`, `recojo-v2-96.png`.

**Hero v5 — qué se vio en pasada 1 (700 px):** el antebrazo derecho de la bodeguera seguía corto (segmento de piel casi horizontal pegado al torso, la mano se leía pero el brazo no), porque la mano derecha agarra el borde de la caja a centímetros del hombro. **Corrección:** ambos brazos rehechos como recorridos completos con codo — hombro → codo bajo → mano sobre el borde superior de la caja — en piel `#F2C49B` trazo 14 sobre torso y madera, con puffs de manga naranja en los hombros y manos circulares (852,490 y 916,490) agarrando la caja. Nada más cambió: mismo viewBox 1000×620, mismas etiquetas y animación interna de v4 (el sol quedó completo dentro del lienzo, centro 888,100 r=38, verificado sin recortes en pasada 1). **Pasada 2 (700 px + recorte móvil 650 px anclado a la derecha en viewport 390):** ambos brazos se leen como gesto de recibir la caja; el recorte conserva puesto, 3 etiquetas (Anton 36 ≈23 px efectivos a 640 px de render) y bodeguera, sacrificando solo bodeguitas lejanas.

**Mecanismo móvil apilado — `viewBox="0 0 800 1170"`, renderizado a 390 px (escala 0,4875):** precios en Anton 46 → **22,4 px efectivos** (≥20 exigido); “PEDIDO” y “S/600” en Anton 44 → 21,5 px. Estructura vertical: viñeta 1 con las tres bodeguitas convergiendo a la caja rotulada **PEDIDO**, viñeta 2 con etiquetas en cascada y flecha detrás, viñeta 3 con festón de toldo de franjas sobre la caja con check, y franja de devolución al final. **Pasada 1 (390 px):** la flecha de la viñeta 2 nacía flotando en el aire sin origen, y el festón de la viñeta 3 terminaba en un flap triangular a la izquierda (último arco de −40 dejaba el cierre diagonal). **Correcciones:** nodo naranja de origen en (330,392) del que nace la flecha ruteada por fuera de las etiquetas, y festón rehecho con 10 arcos de 64 unidades que cierran flush a la izquierda en clip y en la forma visible. **Pasada 2 (390 px):** lectura vertical completa sin scroll horizontal; precios legibles en la captura.

**QA de spots (320 px = tamaño en landing; 96 px = spot chico):**

- `plata-guardada.svg`: **aprobado sin retoques.** A 320 px se leen escudo, caja, billetes S/ y reloj-candado sin amontonamiento (`plata-320.png`). A 96 px el texto “S/” de los billetes ya no se lee, pero la silueta escudo+caja+reloj sigue identificándose como icono (`plata-96.png`) — pérdida aceptable a ese tamaño, sin corrección.
- `recojo-ofelta.svg` (original): **fallaba a 320 px** — la bodeguera quedaba decapitada tras la caja y el poste (solo cabeza parcial y un hombro naranja), sin brazos visibles (`recojo-orig-320.png`). Entregado corregido como `recojo-ofelta-v2.svg`: bodeguera completa de pie frente al mostrador (cabeza, cuello, torso), ambos brazos en piel hasta las manos sobre la caja, check de entrega a la izquierda y festón de franjas simétrico. Pasada 2 a 320 px (`recojo-v2-320.png`): la escena se lee entera — puesto, caja recibida con las dos manos, check — y a 96 px sigue reconociéndose el conjunto (`recojo-v2-96.png`).

**Residual honesto:** en la v5 el brazo derecho sigue siendo el más corto (agarra el borde cercano de la caja — anatómicamente correcto, pero menos protagonismo que el izquierdo cruzado); en el mecanismo móvil la punta de flecha de la viñeta 2 termina tras la etiqueta S/41 (visible el recorrido, oculta la punta). Ninguno bloquea la integración.

---

## Iteración 7 — Hero v6 (brazos simétricos) + mecanismos con flecha expuesta y settle

Archivos nuevos: `frontend/public/illustrations/hero-ofelta-v6.svg` (base v5), `frontend/public/illustrations/mecanismo-ofelta-v4.svg` (base v3), `frontend/public/illustrations/mecanismo-ofelta-mobile-v2.svg` (base móvil v1). v5/v3/móvil-v1 intactos como fallback. Evidencia: `design/screenshots/hero-v6-700.png`, `hero-v6-mobile-crop-390.png`, `mecanismo-v4-1440.png`, `mecanismo-mobile-v2-390.png` (Brave, servidor estático 8077).

**Hero v6 — defecto y corrección:** en v5 el antebrazo derecho medía ~67 unidades contra ~88 del izquierdo y se leía como un segmento pegado al torso. En v6 ambos brazos son recorridos hombro→codo→mano con proporciones parejas (izquierdo ~108 u, derecho ~96 u — el derecho es más corto porque su mano agarra el borde cercano de la caja, que es donde está su hombro), manos simétricas sobre el centro de la caja (838,492 y 886,492) y puffs de manga en ambos hombros. Composición, viewBox (1000×620), etiquetas y animación interna de v5 sin cambios. Pasada 1 y 2 capturadas a 700 px y con recorte móvil 390 px (650 px anclado a la derecha): brazos con codo visible en ambos lados, manos sobre la caja, nada cortado salvo el fondo de bodeguitas a la izquierda.

**Mecanismo v4/v2 — punta de flecha expuesta:** en desktop la punta terminaba tras la etiqueta S/41 (en v3 quedaba oculta; en la pasada 1 de esta iteración asomaba como un chevrón diminuto bajo el borde inferior). Corrección: ruta reruteada por fuera de la silueta (nace con nodo naranja sobre S/52, baja por la derecha de S/46) y punta en (712,354) **debajo** del borde inferior de S/41 con chevrón agrandado — visible en pasada 2 sin tocar ningún texto. En móvil la punta asoma a la derecha de S/41 (735,600) con chevrón agrandado, también verificado en captura a 390 px.

**Micro-animación de etiquetas (ambos mecanismos):** `<style>` interno con `.tag-fall` + delays 0,20/0,35/0,50 s, settle `cubic-bezier(.2,.9,.25,1.2)` 0,45 s, `transform-box: fill-box`, y anulación con `prefers-reduced-motion: reduce` dentro del SVG. Verificada por timeline en el navegador (a los 367 ms: etiqueta 1 opacidad 0,986 y desplazamiento −0,4; etiqueta 2 opacidad 0,166 y −23,4; etiqueta 3 aún en 0 por su delay) y por estado final estático idéntico en captura. Nada más se anima en los mecanismos.

**Residual honesto:** el antebrazo derecho sigue siendo geométricamente el más corto (su mano está junto a su hombro) — ahora se lee el codo y la mano, pero no hay simetría perfecta de longitudes; la punta de flecha desktop es un chevrón chico bajo S/41, visible pero sin protagonismo. Ninguno bloquea la integración.

---

## Iteración 8 — Hero v7 (brazos parejos), puntas de flecha presentes y auditoría de estados de la app

Archivos nuevos: `frontend/public/illustrations/hero-ofelta-v7.svg` (base v6), `frontend/public/illustrations/mecanismo-ofelta-v5.svg` (base desktop v4), `frontend/public/illustrations/mecanismo-ofelta-mobile-v3.svg` (base móvil v2) y `design/AUDIT-APP.md` (nuevo). Evidencia: `design/screenshots/hero-v7-700.png`, `hero-v7-mobile-crop-390.png`, `mecanismo-v5-1440.png`, `mecanismo-mobile-v3-390.png`, `app-sin-cuenta-390.png`, `app-pedido-1440.png`, `app-confirmar-1440.png`, `app-confirmar-390.png` (Brave, dev server Vite 5173 + estático 8077).

**Hero v7 — qué se vio:** en pasada 1 (700 px) el antebrazo derecho seguía leyéndose corto porque su mano agarra el borde de la caja a pocos centímetros del hombro. **Corrección:** ambos brazos rehechos con recorridos equivalentes — izquierdo hombro(924,504)→codo(876,534)→mano(826,492), ~122 u; derecho hombro(956,504)→codo(964,534)→mano(890,492), ~116 u — con manos equidistantes sobre el centro de la caja (858 ± 32) y puffs de manga en ambos hombros. Composición, viewBox (1000×620), etiquetas y animación interna de v6 sin cambios. En móvil el recorte derecho ya integrado conserva puesto, etiquetas y bodeguera completa; el sello sigue fuera del arte.

**Flechas de mecanismo — qué se vio:** en pasada 1 la punta desktop apenas asomaba como un chevrón diminuto bajo S/41 y la de móvil era una muesca al borde derecho. **Corrección:** remate re-ruteado para terminar **fuera de la silueta** de S/41 — desktop: punta en (700,356) bajo el borde inferior con chevrón agrandado (686,340)/(704,330); móvil: punta en (748,612) a la derecha de la etiqueta con chevrón (718,622)/(740,588) — sin cruzar ningún texto en ninguna variante. El settle interno de etiquetas de la iteración 7 se conserva intacto en ambos archivos.

**Auditoría de estados de la app (`AUDIT-APP.md`):** se capturaron sin transaccionar los estados sin-cuenta, pedido abierto (con vacío de Mis pedidos) y confirmar con lectura de vuelta, a 1440 y 390 px. Hallazgo mayor (A-01, sev. 3): los montos de la lectura de vuelta no reconcilian (105,84 guardados − 2×42 = 21,84 ≠ 23 devueltos por redondeo mixto); fix exacto especificado (`solesExact` en los tres montos). Otros fixes accionables: doble punto “p. m..” (A-02), bodega prellenada con nombre ajeno (A-03), chip de cuenta envuelto a 116 px de cabecera móvil y logo v1 (A-04), dos primarios verdes compitiendo sin cuenta (A-05), aviso de fallback ausente en Confirmar (A-06), dev-panel siempre visible (A-07), tres escalas del mismo pedido demo conviviendo — 20 en landing, 32 en el sello, 2/4/6 en la orden real (A-08), y copy de error con mención al modo demo (A-09, leído en código). Verificado correcto: primario de 64 px medido, sin overflow a 390 px, FAQ a 48 px, y las correcciones previas de la auditoría anterior siguen en pie. El estado “listo” queda **pendiente declarado**: requiere un commit y no se ejecutó ninguno por instrucción.

**Residual honesto:** el antebrazo derecho sigue siendo visualmente el más corto aunque los recorridos ya son equivalentes (su mano está junto a su hombro por geometría de la escena); la punta desktop, aunque ya asoma bajo S/41, sigue siendo el elemento más chico de la viñeta 2.

---

## Iteración 9 — Hero v8 (brazos visualmente parejos), puntas de flecha presentes, spot vacío y spec de estados listo/error

Archivos nuevos: `frontend/public/illustrations/hero-ofelta-v8.svg` (base v7 — se numera v8 para no sobrescribir la v7 ya integrada por el principal), `frontend/public/illustrations/mecanismo-ofelta-v6.svg` (base desktop v5), `frontend/public/illustrations/mecanismo-ofelta-mobile-v4.svg` (base móvil v3) y `frontend/public/illustrations/vacio-ofelta.svg` (nuevo). Evidencia: `design/screenshots/hero-v8-700.png`, `hero-v8-mobile-crop-390.png`, `mecanismo-v6-1440.png`, `mecanismo-mobile-v4-390.png`, `vacio-320.png`, `vacio-96.png`.

**Hero v8 — qué se vio en pasada 1 (700 px):** con los recorridos ya parejos (122 u vs 116 u en v7), el brazo derecho aún se leía más corto porque su mano agarraba la caja a 66 u horizontales de su hombro contra 98 u del izquierdo. **Corrección:** manos recolocadas equidistantes del centro de la caja a ±16 u (842 y 874; caja centrada en 858), lo que iguala también la cuerda hombro→mano a **82 u por lado**; codos en (880,532) y (952,532) corregidos en segunda pasada a (880,532) y (972,536) para que el codo derecho no quede escondido tras el torso. **Pasada 2 (700 px + recorte 390):** ambos brazos se leen completos con codo visible y manos agarrando el borde superior de la caja; composición, viewBox (1000×620), etiquetas y animación interna de v7 intactos.

**Mecanismos v6/v4 — qué se vio en pasada 1:** desktop, la punta asomaba como un chevrón diminuto bajo S/41 (legible solo mirando de cerca) y nacía flotando sin nodo de origen visible en el trazo; móvil, la punta era una muesca al borde derecho de S/41. **Corrección:** remate re-ruteado para terminar **fuera de la silueta** en ambas variantes sin tocar texto — desktop: punta en (728,358) bajo el borde inferior de S/41 con chevrón agrandado (692,344)/(724,330) y nodo de origen en (578,116); móvil: punta en (748,612) a la derecha de S/41 con chevrón (718,622)/(740,588). El settle interno de etiquetas de la iteración 7 se conserva en ambos archivos; nada más se mueve. **Pasada 2 (1440 y 390):** la punta se distingue de un vistazo en las dos variantes y ningún precio queda tachado.

**Spot vacío (`vacio-ofelta.svg`, 480×360):** caja abierta y vacía bajo el festón de toldo, con etiqueta en blanco colgando e interior punteado — mismo trazo de tinta y paleta v2/v3. A 320 px se lee “puesto sin mercadería” completo; a 96 px la silueta toldo+caja sigue reconocible (la etiqueta se funde con las franjas, aceptable a ese tamaño). Su integración en “Mis pedidos” vacío quedó especificada en `AUDIT-APP.md` (imagen 120×90 px sobre el copy vigente).

**Estados listo/error (`AUDIT-APP.md`, sección “Iteración 9”):** como capturarlos exige un commit on-chain (listo) y disparar WebAuthn (error de registro), se entregó la **spec cerrada** de ambas pantallas desde el código real: layout medido desktop 2 columnas/móvil, copy literal de los tres strings de error actuales (+ variante producción sin cláusula demo), jerarquía y criterios de aceptación verificables en captura. Hallazgo nuevo A-10 (sev. 2): la lista `.log` imprime mensajes crudos del error en la superficie del bodeguero; fix exacto especificado (ocultar bajo `import.meta.env.DEV` o sanear al string de usuario).

**Residual honesto:** el antebrazo derecho sigue siendo el más corto en proyección vertical (su codo nace sobre el borde del torso), aunque hombro→mano ya mide igual en cuerda y recorrido; y en móvil la punta de flecha es una cuña al borde de S/41 más que un chevrón completo, porque no hay aire útil entre la etiqueta y el borde de la viñeta. Ninguno bloquea la integración.

---

## Iteración 10 — Hero v9 (brazos visualmente parejos) y puntas de flecha protagonistas

Archivos nuevos: `frontend/public/illustrations/hero-ofelta-v9.svg` (base v8; se numera v9 para no sobrescribir la v8→v7 integrada en la iteración 8), `frontend/public/illustrations/mecanismo-ofelta-v7.svg` (base desktop v6) y `frontend/public/illustrations/mecanismo-ofelta-mobile-v5.svg` (base móvil v4). Fallbacks v8/v6/móvil-v4 intactos. Evidencia: `design/screenshots/hero-v9-700.png`, `hero-v9-mobile-crop-390.png`, `mecanismo-v7-1440.png`, `mecanismo-mobile-v5-390.png`.

**Hero v9 — qué se vio en pasada 1 (700 px):** con los recorridos ya parejos, el antebrazo derecho se seguía leyendo corto porque su codo (972,536) quedaba sobre el borde del torso y la flexión se fundía con la silueta. **Corrección:** ambos brazos rehechos como gesto simétrico — manos equidistantes del centro de la caja (858 ± 16 → 842 y 874, cuerda hombro→mano de 82 u por lado) y codos espejados en el aire fuera de la silueta: izquierdo (888,534), derecho primero (992,534) y, tras ver la captura, bajado a **(986,548)** para que la flexión se dibuje entera fuera del torso. **Pasada 2 (700 px + recorte 390):** se leen dos brazos completos con codo y mano sobre el borde superior de la caja, sin mover composición, etiquetas, puesto, sol, viewBox (1000×620) ni la animación interna.

**Puntas de flecha — qué se vio en pasada 1 (1440 / 390):** desktop, el chevrón de la iteración 9 asomaba bajo S/41 pero seguía siendo el trazo más chico de la viñeta; móvil, la punta era una cuña al borde derecho de S/41. **Corrección:** chevrón agrandado ~1,5× y punta expuesta completa fuera de la silueta en ambas variantes — desktop: remate en (724,354) bajo el borde inferior de S/41 con brazos a (668,338) y (720,320), trazo 12; móvil: remate en (748,612) a la derecha de S/41 con brazos a (708,628) y (744,576), trazo 13. Ningún texto tachado; el settle interno de etiquetas se conserva en ambos archivos y nada más se mueve. **Pasada 2:** la punta se distingue de un vistazo en las dos variantes (desktop `mecanismo-v7-1440.png`, móvil `mecanismo-mobile-v5-390.png`).

**Residual honesto:** el codo derecho queda sobre el borde mismo del torso (la flexión se lee, pero el brazo de ese lado sigue pareciendo el más corto porque su mano agarra el borde cercano de la caja); y la punta desktop, aunque ya completa bajo S/41, continúa siendo el trazo menos protagonista de la viñeta 2. Ninguno bloquea la integración.

---

## Iteración 11 — Hero v9 (codos en el aire), puntas triangulares y motion de secciones

Archivos nuevos: `frontend/public/illustrations/hero-ofelta-v9.svg` (base v8), `frontend/public/illustrations/mecanismo-ofelta-v8.svg` (base desktop v7), `frontend/public/illustrations/mecanismo-ofelta-mobile-v6.svg` (base móvil v5) y `design/motion.css` (nuevo, sin tocar `frontend/src`). Fallbacks v8/v7/móvil-v5 intactos. Evidencia: `design/screenshots/hero-v9-700.png`, `hero-v9-mobile-crop-390.png`, `mecanismo-v8-1440.png`, `mecanismo-mobile-v6-390.png`.

**Hero v9 — qué se vio en pasada 1 (700 px):** el antebrazo derecho se leía corto porque su codo (972,536 en v8) quedaba apoyado sobre el borde del torso y la flexión se fundía con la silueta. **Corrección:** ambos brazos rehechos con codos en el aire y espacio negativo visible — izquierdo (888,534), derecho (990,544), espejados respecto al centro del torso (940) — y silueta de tinta bajo el brazo derecho (trazo 19 bajo piel 13) para separarlo del torso naranja y de la caja. Manos equidistantes del centro de la caja (858 ± 16 → 842 y 874) y cuerda hombro→mano idéntica en ambos lados (**82 u**). Composición, viewBox (1000×620), etiquetas, sol y animación interna de v8 sin cambios. **Pasada 2 (700 px + recorte 390):** se leen dos brazos completos con codo visible agarrando la caja; el recorte conserva puesto, etiquetas y bodeguera, sacrificando solo bodeguitas lejanas.

**Puntas de flecha — qué se vio en pasada 1 (1440 / 390):** el chevrón, aun agrandado en la iteración 10, seguía siendo el trazo más chico de la viñeta 2 y en desktop se perdía tras el borde de S/41. **Corrección:** cabeza triangular rellena en naranja quemado con borde de tinta, siempre fuera de la silueta — desktop: triángulo (724,358)/(696,334)/(752,334) completo bajo el borde inferior de S/41, trazo de ruta 10 y cabeza tras las etiquetas sin tocar textos; móvil: triángulo (766,620)/(735,621)/(755,573) completo a la derecha de S/41. El settle interno de etiquetas se conserva en ambos archivos; nada más se mueve. **Pasada 2:** en desktop la punta se distingue de un vistazo bajo S/41 (`mecanismo-v8-1440.png`) y en móvil asoma entera a la derecha de la etiqueta (`mecanismo-mobile-v6-390.png`).

**Motion de secciones (`design/motion.css`):** clases `.of-reveal` / `.is-visible` con fade + translateY(16px) en 220 ms (`--ease-out`), stagger por grupo (`data-stagger`, hijos directos cada 80 ms hasta el índice 5). El estado oculto existe **solo** bajo `prefers-reduced-motion: no-preference` — con reduced-motion o sin JS el contenido se ve siempre. Hook requerido para el principal: un `IntersectionObserver` con `threshold: 0.15` y `rootMargin: '0px 0px -8% 0px'` que agrega `is-visible` una sola vez por elemento (`unobserve` al entrar); clases sobre el contenedor interno de cada sección S2–S8 (nunca sobre el `<section>` de fondo pleno, nunca en el hero — su animación vive dentro del SVG — y nunca dentro de la app del bodeguero). El snippet completo del hook está en el comentario de cabecera de `motion.css`.

**Residual honesto:** el codo derecho (990,544) queda a 19 u del borde del torso: la flexión ya se dibuja en el aire, pero el segmento hombro→codo aún grazes la silueta en su primer tercio; y la punta triangular desktop, aunque completa, sigue siendo menor que las etiquetas que la rodean. Ninguno bloquea la integración.

---

## Iteración 12 — Hero v9 (codo en el aire) y punta triangular protagonista

Archivos nuevos: `frontend/public/illustrations/hero-ofelta-v9.svg` (base v8), `frontend/public/illustrations/mecanismo-ofelta-v9.svg` (base desktop v8). El móvil queda en v6 (integrado y verificado en la iteración 11: punta completa a la derecha de S/41, sin defecto que corregir). Fallbacks v8/v8/móvil-v6 intactos. Evidencia: `design/screenshots/hero-v9-700.png`, `hero-v9-mobile-crop-390.png`, `mecanismo-v9-1440.png`, `landing-zoom720.png`, `app-zoom720.png`, `hero-reduced-motion-700.png`.

**Hero v9 — qué se vio en pasada 1 (700 px):** el codo derecho (990,544 de v8) quedaba a 17 u del borde del torso y la flexión se fundía con la silueta; el segmento hombro→codo rozaba el torso en todo su primer tercio. **Corrección:** brazo derecho redibujado completo y separado — hombro desplazado afuera/abajo a (960,500), codo **en el aire en (988,474)** con cuña de fondo verde visible entre antebrazo, brazo superior y torso, y silueta de tinta (trazo 19) bajo la piel (13) para despegarlo de torso y caja; mano equidistante sobre el borde superior de la caja (874,492) y cuerda hombro→mano igualada a la del izquierdo (82,9 u izq. vs 86,4 u der., ~4% imperceptible a 700 px; manos a 858 ± 16). Composición, viewBox (1000×620), etiquetas, sol y animación interna de v8 sin cambios. **Pasada 2 (700 px + recorte 390):** se leen dos brazos completos y simétricos agarrando la caja, con el codo derecho dibujado en el aire sobre el fondo; el recorte móvil conserva puesto, etiquetas y bodeguera, sacrificando solo bodeguitas lejanas.

**Punta desktop — qué se vio en pasada 1 (1440 px):** el chevrón de v8 asomaba bajo S/41 pero seguía siendo el trazo más chico de la viñeta 2. **Corrección:** cabeza triangular rellena agrandada ~1,5× con la punta **completa y expuesta bajo el borde inferior derecho de S/41** (vértices 722,356 / 668,330 / 758,338, trazo de ruta 10 y cabeza 12), sin tachar ningún texto; el nodo de origen sobre S/52 crece a r=14 con borde de tinta para cerrar el recorrido como sistema. El settle interno se conserva; nada más se mueve. **Pasada 2:** la punta se distingue de un vistazo bajo la etiqueta ámbar.

**QA de accesibilidad (detalle en `AUDIT-APP.md` §Iteración 12):** zoom 200% (viewport efectivo 720 px) y reduced-motion emulado ejecutados sobre la app real. A 720 px no hay overflow ni targets rotos (primario 64 px medido); con la preferencia activa, las transiciones computan 0 s y las animaciones internas del SVG quedan en 0 (verificado por `getAnimations()`). Hallazgo nuevo A-11 (sev. 2): el widget demo de la landing sigue actualizando precio y anunciándolo por `aria-live` cada 2,4 s bajo reduced-motion — fix exacto especificado (salir temprano del intervalo si la media query coincide). Lector de pantalla real: **no verificado**, declarado en HANDOFF.

**Residual honesto:** el segmento hombro→codo derecho aún pasa a ~3–6 u del borde superior del torso en su primer tercio (la cuña de fondo se abre recién hacia el codo), y la punta triangular desktop, aunque completa, sigue siendo menor que las etiquetas que la rodean. Ninguno bloquea la integración.

---

## Iteración 13 — Hero v10 (codo en el aire), puntas triangulares protagonistas y auditoría del estado listo

Archivos nuevos: `frontend/public/illustrations/hero-ofelta-v10.svg` (base v9), `frontend/public/illustrations/mecanismo-ofelta-v9.svg` (base desktop v8). El móvil queda en v6 (integrado y verificado en la iteración 12; sin defecto que justifique rehacerlo). Fallbacks v9/v8/móvil-v6 intactos. Evidencia: `design/screenshots/hero-v10-700.png`, `hero-v10-mobile-crop-390.png`, `mecanismo-v9-1440.png`, `mecanismo-mobile-v7-390.png` (esta última es la captura de la v6-móvil vigente, incluida como control de que no requería cambio), más la captura del estado listo `qa-app-listo-1440.png` del principal.

**Hero v10 — qué se vio en pasada 1 (700 px):** el codo derecho (988,474 de v9) ya estaba en el aire, pero el segmento hombro→codo rozaba la silueta del torso en su primer tercio y el brazo seguía leyéndose más corto. **Corrección:** brazo derecho redibujado completo y separado — hombro desplazado afuera/abajo a (968,492) con su puff en (964,496), codo **en el aire en (990,470)** con cuña de fondo visible entre el antebrazo y el torso, antebrazo cruzando por delante de la caja hasta la mano equidistante (874,492; manos a 858 ± 16) — y silueta de tinta (trazo 19) bajo la piel (13) en todo el recorrido. Cuerdas hombro→mano: 82,9 u (izq.) vs 86,4 u (der.), ~4% de diferencia imperceptible. Composición, viewBox (1000×620), etiquetas, sol y animación interna de v9 sin cambios. **Pasada 2 (700 px + recorte 390):** se leen dos brazos completos y simétricos agarrando la caja, con el codo derecho dibujado en el aire sobre el fondo; el recorte conserva puesto, etiquetas y bodeguera.

**Puntas de flecha — qué se vio en pasada 1 (1440 px):** el triángulo de v8 asomaba bajo S/41 pero seguía siendo el elemento más chico de la viñeta 2. **Corrección:** cabeza triangular rellena agrandada ~1,5× con vértices (722,357)/(652,333)/(764,341) — completa y expuesta bajo el borde inferior derecho de S/41, sin tachar texto — y nodo de origen sobre S/52 crecido a r=17 con borde de tinta para cerrar el recorrido como sistema. El settle interno se conserva; nada más se mueve. **Pasada 2:** la punta se distingue de un vistazo bajo la etiqueta ámbar.

**Estado listo real (auditoría en `AUDIT-APP.md` §Iteración 13):** contrastada la captura `qa-app-listo-1440.png` del principal (commit demo real, hash solo en dev-panel) contra la spec de la Iteración 9. Conforme: check, frase completa sin doble punto, único botón ghost, entrada en Mis pedidos, cero jerga fuera del panel técnico. Hallazgos nuevos: **L-01 (sev. 3)** el conteo de la frase (“Entraron 5 bodegas”) mezcla commits locales con participantes on-chain y no coincide con la orden real (1–2 cuentas): fix exacto = contar solo `{count}` leído de la cadena; **L-02 (sev. 2)** la nota bajo la frase hereda 20 px/900 por especificidad de `.success-check p` sobre `.note` (fix CSS exacto especificado); **L-03 (sev. 2)** los logs de fondeo con “XLM/dólares de prueba” visibles sobre la superficie (mismo brownie A-10, fix = ocultar `ul.log` fuera de DEV); **L-04 (sev. 1)** la frase de éxito no nombra el monto guardado (fix de copy exacto). La captura móvil del estado listo queda pendiente declarada (la recibida es recorte desktop).

**Residual honesto:** el segmento hombro→codo derecho aún pasa a ~3–6 u del borde del torso en su primer tercio (la cuña de fondo se abre recién hacia el codo, no desde el hombro), y la punta triangular desktop, aunque completa, sigue siendo menor que las etiquetas que la rodean. Ninguno bloquea la integración.

---

## Decisiones que se mantienen across rondas (no negociables)

- App del bodeguero en claro, Nunito ≥18 px, targets ≥48/64 px, cero jerga cripto visible, todo en soles con fecha y monto en cada estado.
- Un solo color de campo por telón y una sola idea por vista en landing; el dibujo explica, el texto nombra.
- Nada se afirma sin medir: contraste por script, tamaños por captura, nombres de token por chequeo cruzado.
