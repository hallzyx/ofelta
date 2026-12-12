# OFELTA — Decisiones de rediseño de la landing

**Concepto (2 líneas).** El puesto del mercado al amanecer: campo verde plaza, papel cálido, toldo de franjas como único motivo y etiquetas de precio que cuelgan y bajan. Una idea por sección, numerada, con el dibujo explicando y el texto solo nombrando.

## Qué quité respecto a la landing actual (y por qué)

- **Header con 4 links + CTA duplicado + logo-icono** → solo la palabra OFELTA. Above the fold hay UN mensaje y UN CTA («Guardar mi plaza»). Nada más compite en la primera pantalla.
- **Badge «COMPRA GRUPADA · HOY», segundo botón «Ver cómo baja» y trust-row de 3 checks** → fuera. La confianza baja a una sola línea bajo el CTA: «Si no se juntan, te devuelven todo».
- **Sello «SE JUNTÓ / 20 BODEGAS» sobre el hero** → fuera; el dibujo ya dice S/52 → S/46 → S/41 sin texto encima.
- **Eyebrow pill + titular de 3 líneas con «SOLO, NO»** → titular de 2 líneas: «Juntos, / Más barato.»
- **Demo con 20 dots ilegibles, auto-incremento cada 2,8 s y aria-live anunciando cambios periódicos** → demo mínima sin auto-play: número grande, barra por tramos (5/12/20), UN botón. Arranca en 11 bodegas para que el primer toque ya baje el precio a S/46. El `aria-live` solo anuncia cambios que provoca la usuaria al tocar.
- **4 preguntas de FAQ** → 3 (fuera «¿Qué pasa si pierdo el celular?»; se responde en la app, no aquí).
- **Mención a Stellar/testnet en el footer** → fuera de la superficie. Solo queda «Prototipo demo · Sin plata real», marcado también en el CTA del cierre.
- **Sección de distribuidoras con 3 etiquetas + botón** → una frase, un titular y un enlace tranquilo. Es audiencia secundaria; no compite con el bodeguero.

## Paleta y tipografía (ratios calculados con script, no de memoria)

| Par | Ratio | Uso |
|---|---|---|
| Papel `#FFF9EE` sobre verde plaza `#0B4A32` | 9,82:1 | Titulares y texto sobre el campo de marca |
| Amarillo precio `#FFC233` sobre verde `#0B4A32` | 6,38:1 | Acento del titular, nota de confianza y enlaces sobre verde |
| Tinta `#153126` sobre papel `#FFF9EE` | 13,37:1 | Texto principal |
| Tinta suave `#3E5A4C` sobre papel | 7,23:1 | Texto de apoyo |
| Tinta `#153126` sobre amarillo `#FFC233` | 8,68:1 | Botones y etiqueta S/52 |
| Ladrillo `#B3401E` sobre papel | 5,46:1 | Solo kickers mono, tachado y signo «+» del FAQ |

Todos ≥ 4,5:1 (AA). El ladrillo es además el segundo color del toldo, junto al papel.

**Tipografía.** Anton para titulares: es una condensada de cartel — la letra que el bodeguero ya lee a distancia en el mercado, pega gritos cortos en mayúsculas y no necesita negrita. Se limita a frases de 2–5 palabras. Cuerpo en Archivo (grotesca humanista, trazo abierto a 19–22 px) para no cansar la vista. Etiquetas en JetBrains Mono a 12–13 px, el único texto bajo 14 px que se permite.

## Presupuesto cognitivo por sección

Cada sección: kicker mono + titular + máximo 2 líneas de apoyo + 1 elemento visual. Hero: titular + 1 línea de precio + nota de devolución + 1 CTA + 1 dibujo. Secciones: 01 Solo pagas de más (etiqueta S/52) · 02 Se juntan, baja, recoges (diagrama de 3 pasos, versión móvil propia) · 03 Mira cómo baja (demo: número + barra + 1 botón) · 04 Si no se juntan, vuelve sola (plata guardada) · 05 El lunes, tu caja (recojo) · 06 Tu camión sale lleno (distribuidoras, sin botón) · 07 Lo que todos preguntan (3 FAQs) · Cierre con el mismo CTA. Padding de sección `clamp(96px, 12vw, 160px)`; texto ≤ 38em salvo el visual; targets ≥ 56 px.

## Pasada 1 → Pasada 2 (vista en captura, 3 segundos por pantalla)

1. **El titular se partía en 3 líneas** («JUNTOS, / MÁS / BARATO.») y el amarillo dominaba todo → bajé el display a `clamp(62px, 7vw, 104px)` y ahora «MÁS BARATO.» entra en una sola línea.
2. **El dibujo del hero quedaba chico y flotando abajo** (el SVG trae aire interno arriba a la izquierda) → columna de arte más ancha al 122 % con `justify-self: end` y menos aire vertical sobre el bloque de texto.
3. **La franja de toldo cortada en el borde superior** se leía como error → se movió al borde inferior del hero, como el faldón del toldo cayendo sobre la siguiente sección.
4. Verificado en captura: sin overflow horizontal a 390 px, CTA a todo ancho en móvil, demo legible en una pasada de ojos.

## Auto-crítica residual (honesta)

- **El dibujo del hero sigue sin mandar.** El SVG reutilizado trae mucho aire interno a la izquierda/arriba; agrandarlo al 122 % ayuda, pero frente a Genomap/Awanta/Tezeo —donde el motivo visual llena el hero— aquí el puesto todavía «vive» en el tercio derecho. Un dibujo propio, dibujado ya recortado para el campo verde, subiría un nivel.
- **La franja de toldo al pie del hero se lee de lejos como dientes** (rojo/blanco alternando contra el papel). Funciona como motivo, pero un borde festoneado real (medios círculos) sería más «toldo» y menos «bandera de carrera».
- **No hay prueba social ni foto real.** Las referencias tampoco abusan, pero Awanta convierte su demo viva en la prueba; aquí la demo está en la sección 03 y el hero depende solo del dibujo.
- **La demo se apaga al llegar a 20** (botón deshabilitado «Precio final: S/41») sin forma de reiniciarla sin recargar. Aceptable en prototipo, pobre como juguete.
- **La sección de distribuidoras es la más débil**: una frase promete pago asegurado, pero sin un segundo elemento (ni caja con check, ni cifra de volumen) queda declarativa frente a la concreción del resto.
- **Anton en mayúsculas continuas cansa** si el titular creciera; hoy sobrevive porque cada titular tiene ≤ 4 palabras. Nada de bajarla al cuerpo.

Capturas reales en `shots/` (servido por HTTP local en 127.0.0.1:8734 y capturado con navegador a 1440 y 390): `hero-desktop-1440.png`, `demo-desktop-1440.png`, `hero-mobile-390.png`.
