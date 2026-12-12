# OFELTA — Brand book v3

> **Juntos baja. Solo, no.** Sistema de diseño para compras agrupadas de bodegueros peruanos: varias bodegas se juntan a un pedido mayorista, el precio baja por tramos (S/52 → S/46 → S/41 por caja) y, si no se alcanza el umbral, la plata vuelve sola.
>
> Fuentes canónicas de esta carpeta: `tokens.css` (variables), `components.css` (clases `of-*`), `contrast.cjs` (contrastes computados — nunca afirmar un ratio sin correrlo), `preview.html` (guía viva), `IA.md`, `PERSONAS.md`, `AUDIT.md`, `HANDOFF.md`. La app actual (`frontend/src/`) todavía consume `tokens.css` + `tokens-v2.css` de v1/v2; esta carpeta es la fuente propuesta para reemplazarlos sin romperla (ver §11 y HANDOFF).

---

## 1. Concepto

### La historia del nombre

**OFELTA = OFERTA + Δ.** “Oferta” es lo que el bodeguero reconoce al instante. La letra distinta —la **L** y la **A triangular** del wordmark— es el Δ (delta): el símbolo de *cambio*, aquí siempre **a la baja**. OFELTA se pronuncia como se lee en un puesto: una oferta dicha en voz alta a las 4 a.m.

### La escalera de la madrugada

El sistema visual nace del momento real del producto: la compra mayorista de madrugada. De ahí sale todo:

- **Las etiquetas de precio** (cartón con argolla, sombra de tinta, giro leve de afiche) son la unidad gráfica repetida: explican los tramos en el hero, son el precio gigante en la app y los montos en el panel.
- **El festón del toldo** (semicírculos) es el divisor entre telones y el borde del isotipo.
- **Las cajas** son cantidad, mercadería y recojo; nunca iconos de moneda.
- **El sendero punteado** es la fila de bodegas que se van sumando hasta cerrar el pedido.

Motivo rector en una frase: **“la ilustración explica; el texto solo nombra”**. Si una sección necesita un párrafo para entenderse, el dibujo está mal.

### Personalidad

| Somos | No somos |
|---|---|
| El campeón de la asociación que explica en persona, con calma | Una fintech fría que habla de “transacciones” |
| Precio de mercado, escrito en soles y en cartón | Neón cripto, candados, monedas flotando |
| Breves: titular de cartel + una línea | Manuales de ayuda, párrafos que compiten con el dibujo |
| De tinta gruesa y bordes duros (se lee a pleno sol) | Degradados, glassmorphism, sombras suaves genéricas |
| Confiables por lo que muestran (monto, fecha, estado) | “Confía en nosotros” sin datos a la vista |

### Reglas de voz

1. Español de mercado, peruano, sin tecnicismos. Verbos conocidos: *guardar, juntar, bajar, recoger, devolver*.
2. Titular corto con actitud (máx. 6 palabras en landing) + una línea de apoyo de máx. 2 renglones. Nada más.
3. Todo monto en **soles con S/** y unidad (“por caja”). Toda fecha con día y hora (“viernes 18:00”).
4. Los errores culpan al sistema, nunca al usuario, y siempre ofrecen el siguiente paso.
5. El panel de asociación puede usar “liquidación/cierre”, pero mantiene soles y verbos simples. La app del bodeguero no usa ni un término de infraestructura.

### Vocabulario core

| Decir en OFELTA | Significa | Nunca decir |
|---|---|---|
| **Plaza** | Mi lugar en el pedido (cantidad reservada) | Cupo en smart contract, posición |
| **Juntarse / juntar el pedido** | Alcanzar el umbral que baja el precio | Activar la orden, threshold |
| **Tramo** | Nivel de precio (S/52 → S/46 → S/41) | Tier, nivel de precio dinámico |
| **Guardar mi plaza** | CTA de confirmación | Confirmar transacción |
| **Tu plata está guardada** | Fondos reservados en el pedido | Depósito en wallet/escrow |
| **Te devuelven el viernes 18:00** | Reembolso por umbral no alcanzado | Reclama tu refund/claim |
| **El mayorista / la distribuidora** | Quien entrega contra el pedido | Counterparty, proveedor on-chain |
| **El campeón** | Persona de la asociación que ayuda en persona | Admin, soporte |
| **En soles, siempre** | Todo monto visible en PEN | USDC/XLM en superficies bodeguero |

**Microcopy de muestra por estado** (la misma en preview y en producción):

| Estado | Texto exacto |
|---|---|
| Sin cuenta | “Primero crea tu cuenta con huella” (botón) · “Sin contraseñas ni códigos raros. Si tu huella no lee, usa el patrón de tu celular.” |
| Plaza guardada | “Plaza guardada ✓ · Entraron 15 bodegas · Faltan 5 para S/41 · Cierra el viernes 18:00” |
| Precio bajó | “Bajó a S/46 — entró la bodega 10” |
| Se juntó | “¡Se juntó! Precio final S/41 · Recoge el lunes en el punto de tu asociación” |
| No se juntó | “No llegamos a las 30 bodegas. Te devolvemos S/600 el viernes 18:00.” |
| Error al guardar | “No se guardó. Toca otra vez — tu plata no se movió.” |
| Sin conexión | “Queda guardado en tu teléfono. Se envía solo cuando vuelva la señal.” *(especificado; ver §11, aún no implementado)* |

---

## 2. Logo

**Isotipo v2** (ver `../frontend/public/logo-ofelta-icon-v2.svg`, 64×64): azulejo verde `#0A5C36` radio 14; festón de toldo crema (banda + 4 semicírculos r=5,5); de él cuelgan **tres etiquetas** con argolla, giradas −6°/+2°/+7° y cada vez **más abajo y más chicas**; la última es ámbar `#FFC53D` (el precio final). Sin texto: a 24 px se lee “puesto con precios que bajan”, no un gráfico de barras.

**Wordmark v2** (ver `logo-ofelta-v2.svg`, 360×96): isotipo + “OFELTA” en Anton, tracking 1,5, la **A final en `#E4572E`** (triangular como el Δ). Sobre campo verde usar `logo-ofelta-alt.svg` (420×120: wordmark crema `#FFF6E3`, A ámbar `#FFC53D`, isotipo invertido en azulejo papel).

| Variante | Archivo | Cuándo |
|---|---|---|
| Primario sobre claro | `logo-ofelta-v2.svg` | Header claro, footer claro, documentos |
| Campo (hero/oscuro) | `logo-ofelta-alt.svg` | Header y footer sobre `--color-field` |
| Isotipo solo | `logo-ofelta-icon-v2.svg` | Favicon, app-head (40 px), avatar de WhatsApp, sello chico |

- **Espacio libre:** alto de una etiqueta (≈20 unidades del viewBox 64) en los cuatro lados.
- **Mínimos:** isotipo 24 px (favicon); lockup completo 96 px de ancho. A <32 px de ancho de lockup, usar solo isotipo.
- **Fondos prohibidos:** foto con gente/movimiento detrás del wordmark; degradados; azul/magenta ajenos; rotar el lockup (las etiquetas ya traen su propio giro −6°/+7°: ese es el único dinamismo permitido).
- **Monocromo (especificado, archivo pendiente):** isotipo+wordmark en un solo color (tinta sobre claro, papel sobre oscuro) para impresión de una tinta. Declarado en HANDOFF como pendiente — no existe el SVG aún.
- **Texto→paths:** antes de imprimir, convertir el `<text>` del wordmark a paths (hoy depende de Anton/Arial Black instaladas).

---

## 3. Color

### Por qué estos colores

El verde es el **toldo** y el campo de madrugada; el papel `#FFF6E3` es el **cartón de precio**; el ámbar es la **etiqueta final**; el naranja quemado es el precio tachado/bajando. Nada de azul eléctrico, naranja “blaze” ajeno ni magenta: tres familias propias (verde campo, papel/tinta, ámbar-naranja precio).

### Familias semánticas por estado del pedido (v3, nuevas)

El color nunca va solo: cada estado = fondo tint + texto ink de la familia + glifo/texto.

| Estado | Token fondo | Token texto | Uso |
|---|---|---|---|
| Guardada (plaza tomada) | `--state-saved-bg` `#DCE8DD` | `--state-saved-ink` `#0B4A2F` (8,17:1 AAA) | Chip “✓ Plaza guardada”, dot “on” |
| En curso (faltan bodegas) | `--state-progress-bg` `#FEF3C7` | `--state-progress-ink` `#7A4A00` (6,72:1 AA) | “Faltan 4 bodegas”, aviso de cierre próximo |
| Juntada (umbral alcanzado) | `--state-done-bg` `#0A5C36` | `--state-done-ink` `#FFF6E3` (7,53:1 AAA) | Sello/estado final sobre field; alt clara: ink sobre `#DCE8DD` (12,61:1) |
| Devuelta (no se juntó) | `--state-refund-bg` `#FFE3D3` | `--state-refund-ink` `#B33E08` (4,76:1 AA) | “Te devolvemos el viernes 18:00” |
| Falló / error | `--state-failed-bg` `#FDECEA` | `--state-failed-ink` `#B42318` (6,12:1 AA) | Alertas, reintentos |

### Contraste (computado con `contrast.cjs`, no declarado)

Correr `node design/contrast.cjs` para regenerar. Salida verificada — **30 de 31 pares AA o mejor**; el único FAIL es intencional y documental:

| Par | Ratio | Nivel |
|---|---|---|
| ink `#17251D` / paper `#FFF6E3` | 14,82:1 | AAA |
| ink / white | 15,92:1 | AAA |
| ink-soft `#3D4A42` / paper | 8,66:1 | AAA |
| ink / cream `#FFEFC9` | 13,98:1 | AAA |
| market-dark `#0B4A2F` / paper | 9,60:1 | AAA |
| market `#146B45` / paper | 6,07:1 | AA |
| price-dark `#B33E08` / paper · / white | 5,41:1 · 5,82:1 | AA |
| price `#E4572E` / paper · / white | 3,43:1 · 3,68:1 | AA solo ≥24 px |
| white / market · / market-dark | 6,52:1 · 10,32:1 | AA · AAA |
| ink / amber `#FFC53D` | 10,09:1 | AAA |
| paper / field `#0A5C36` · / field-deep `#084C2C` | 7,53:1 · 9,39:1 | AAA |
| amber / field | 5,12:1 | AA |
| **price `#E4572E` / field** | **2,20:1** | **FAIL — prohibido en texto sobre verde** |
| guardada / en curso / juntada / devuelta | 8,17 / 6,72 / 7,53 / 4,76:1 | AAA / AA / AAA / AA |
| error / paper · / white | 6,12:1 · 6,57:1 | AA |
| focus `#B33E08` / paper | 5,41:1 | AA |

Regla práctica: sobre el campo verde se habla en **papel o ámbar**; el naranja quemado solo vive sobre claro y en tamaños de precio.

---

## 4. Tipografía

Google Fonts: `Anton` · `Nunito 400;600;700;800;900` · `IBM Plex Mono 500;600;700`.

| Rol | Fuente / peso | Tamaño | Tracking / leading | Por qué |
|---|---|---|---|---|
| Display landing | Anton 400 (único peso) | `clamp(54px, 8.5vw, 124px)` | tracking 0,005 em, lh 0,98, MAYÚSCULAS | Rótulo pintado de mercado: condensada, de afiche. Se evaluó Bricolage y se descartó: es el default de las tres referencias y olía a familia de templates; además su carácter “tech” compite con el mercado |
| H2 landing | Anton | `clamp(38px, 4.6vw, 68px)` | lh 1,02 | Mismo sistema, un escalón abajo |
| Titular app | Nunito 900 | 32 px (`--text-h1`); `.app-title` real: 28 px | lh 1,15 aprox. | La app no usa Anton: el bodeguero escanea, no lee afiches |
| Precio héroe app | Nunito 900 tabular | 56 px (`--text-price-hero`) | lh 1,05 | El monto manda; tabular para que no baile al cambiar |
| Precio demo landing | Nunito 900 tabular | `clamp(48px, 6vw, 72px)` | — | Mismo rol, escala de cartelera |
| Cuerpo app | Nunito 400/600 | **18 px** (`--text-body`), piso 17 px | lh 1,45 | Legibilidad 45+ a pleno sol; nunca menor en superficie bodeguero |
| Etiquetas/sellos | IBM Plex Mono 600/700 | 15 px (`--text-label`), 14 px en sellos chicos | tracking 0,14 em, MAYÚSCULAS | Voz de boleto/sello de caja: técnica pero en dosis mínimas, siempre acompañada de texto claro |
| Panel (escritorio) | Nunito + Mono | cuerpo 18, tablas 16 (`--text-panel-small`) | lh 1,45 | Usuario experto; la densidad mayor se tolera solo ahí |

**Presupuesto tipográfico por pantalla (app):** máximo **5 tamaños** visibles (etiqueta 17, cuerpo 18, estado 20, precio 56, titular 28/32). Si una pantalla nueva necesita un sexto tamaño, primero se revisa la pantalla, no se agrega el tamaño. (La landing no tiene este techo: su sistema es póster, no herramienta.)

---

## 5. Layout y grid

### Landing (desktop primero en composición, móvil primero en lectura)

- Contenedor: `--container: 1180px`, gutter `clamp(20px, 6vw, 96px)`. En desktop el contenido **sangra a los bordes del gutter**, no flota centrado: el hero es campo pleno de borde a borde y la ilustración toca el borde derecho.
- Hero desktop (≥1024 px): grilla **6fr / 6fr**, `min-height: calc(100svh - 76px)` (76 px = alto del header v2), padding-top 48 px. Titular a 122,4 px medidos a 1440 px de viewport.
- Hero móvil (<1024 px): una columna; H1 piso 54 px; CTAs apilados ancho completo; ilustración debajo a 100% (373 px medidos a 390 px).
- Secciones: `--section-pad-y: clamp(72px, 10vw, 140px)` vertical, una idea por vista. Divisor festón `.ofelta-scallop` (24 px de alto, patrón 48 px) entre telones.
- Breakpoints del sistema: **640** (sello chico, footer), **860/880** (nav y grillas), **900** (splits), **1024** (hero 2 col y layout app 2 col).

### App bodeguero

- Móvil: columna única `--app-max-width: 480px`, padding-x 20 px (medido: `scrollWidth` 402 px a viewport 390 — **overflow horizontal de 12 px**, hallazgo AUDIT F-04).
- Desktop (≥1024 px): la columna se abre a **1120 px en 2 columnas** (`1fr` principal + `380px` lateral sticky `top:24px`, gap 32 px) — corrección ya integrada, verificada en captura `app-desktop-1440.png`.
- Una acción primaria por pantalla, siempre full-width abajo en móvil; en desktop va al final de la tarjeta de su paso (no flotante).

---

## 6. Motion

Principios (con valores de token, no adjetivos):

1. **La etiqueta cae, el resto no baila.** Único movimiento con significado: al cambiar de tramo, la etiqueta de precio se asienta con `--motion-tag-settle` (240 ms, `cubic-bezier(.2,.9,.25,1.2)` — rebote leve de cartón que cae). El conteo “faltan X” anima en 600 ms (`--dur-count`).
2. **El sello se estampa:** escala .92→1 + giro −10°→−6° en 240 ms con `--ease-settle`. Sin rebotes repetidos (una vez por estado).
3. **Pendiente se mueve, fallido se queda quieto:** durante “guardando…”, solo el botón cambia de texto y baja opacidad a .55; el error aparece estático con borde de alerta. Nada parpadea.
4. **Duraciones cerradas:** press 120 ms (`--dur-press`) · panel/sheet 220 ms (`--dur-panel`) · tag-settle 240 ms · conteo 600 ms. Sin duraciones nuevas sin token.
5. **Reduced motion manda:** con `prefers-reduced-motion`, todos los tokens a 0 ms (regla en `tokens.css`) y el estado final se lee en texto (“Bajó a S/46”). Hoy la landing implementada **no** anima el dibujo del sendero (eso está especificado, no construido: §11).

---

## 7. Momentos firma (signature moments)

1. **Hero — la escalera se dibuja sola (especificado, parcial hoy):** las tres etiquetas se asientan en secuencia 52→46→41 con su sombra de tinta mientras el contador baja; el sello “SE JUNTÓ” se estampa sobre la última. Hoy en producción las etiquetas del SVG son estáticas y la animación vive en el widget de precio (intervalo 2.400 ms por bodega, botón “+1 bodega”). La versión completa (trazo del sendero dibujándose) está en HANDOFF como pendiente.
2. **Plaza guardada:** check verde de 96 px + frase de estado completa en una sola lectura (20 px/900). Sin confeti, sin sonido: el momento es la frase.
3. **El reembolso se nombra con fecha:** “Te devolvemos S/600 el viernes 18:00” — el momento de confianza más importante del producto, con monto y día, nunca “reembolso procesado”.

---

## 8. Especificación de pantallas

### Landing (L-01…L-08): ver `IA.md` §2 para mapa completo y `frontend/src/LandingV2.tsx` como implementación actual. Titulares exactos: H1 “JUNTOS BAJA. SOLO, NO.” · S2 “DE A POCOS, PAGAS DE MÁS.” · S3 “SE JUNTAN. BAJA. RECOGES.” · S4 “TU PLATA NO SE SUELTA HASTA QUE SE JUNTE.” · S5 “EL LUNES, TU CAJA.” · S6 “TU CAMIÓN SALE LLENO. TU PAGO, SEGURO.” · S8 “MAÑANA BAJA OTRA VEZ.”

### App bodeguero (pasos reales implementados hoy)

| Paso | Pantalla | Acción primaria única | Estado legible |
|---|---|---|---|
| 1 | Tu bodega (nombre + cuenta con huella o demo) | 64 px “Crear mi cuenta con huella” | “Sin cuenta aún” / “Cuenta con huella ✓” |
| 2 | Pedido abierto | 64 px “Guardar mi plaza” | Precio gigante + “Faltan 5 para el mejor precio” |
| 3 | Confirmar (lectura de vuelta) | 64 px “Sí, guardar mi plaza” / “Confirmar con tu huella” | Monto a guardar hoy + devolución si baja/no se junta |
| 4 | Plaza guardada | Ghost “Ver el pedido” | Check 96 px + frase de estado completa |

### Panel asociación/distribuidora

Especificado en `IA.md` (P-01…P-07). **No construido**: no hay UI de panel en la app actual; el único rastro es el panel técnico de demo (contrato, fuente de la orden, tipo de cambio), que es superficie de desarrollador, no del panel.

---

## 9. Accesibilidad (checklist con estado)

- [x] Contraste AA o mejor verificado por script en todo par de texto en uso (`design/contrast.cjs`, 30/31; el FAIL es par prohibido documentado).
- [x] Foco visible 3 px (`--color-focus`) + offset 3 px en botones, links, inputs y `summary` (regla global en `app.css` + `.of-*:focus-visible` en components.css).
- [x] Targets ≥48 px; primario 64 px; stepper 64×64 px con `aria-label` (“Quitar/Agregar una caja”).
- [x] Estado nunca solo por color: texto + glifo en chips, dots acompañados de frase, precio tachado + precio nuevo.
- [x] `aria-live="polite"` en widget de precio, paso listo y registro de actividad; errores con `role="alert"`.
- [x] `prefers-reduced-motion`: tokens a 0 ms (especificado en tokens v1/v2/v3; la landing actual no tiene animaciones de dibujo que desactivar).
- [ ] **Hecho en AUDIT como pendiente:** `summary` de FAQ mide 40 px de alto (< 48 px de piso) — subir a 48 px.
- [ ] **Pendiente:** pasada real con lector de pantalla (NVDA/VoiceOver) y zoom 200 % en la app; hoy solo hay declaración.
- [ ] **Pendiente:** nombre accesible para la ilustración hero en móvil cuando el sello la tapa (el `alt` actual describe la escena completa que en 390 px no se ve entera).

---

## 10. Ilustraciones (sistema, no assets sueltos)

| Archivo | viewBox | Fondo esperado | Regla de recorte |
|---|---|---|---|
| `illustrations/hero-ofelta.svg` | 1200×640 | `--color-field` (trazo crema) | **No recortar** etiquetas S/52→S/41 ni el sol; en móvil se escala completa (nunca `slice` que corte la bodeguera de la derecha, hallazgo AUDIT F-02) |
| `illustrations/mecanismo-ofelta.svg` | 1200×560 | paper/white | No recortar la franja de devolución inferior: es la mitad del mensaje |
| `illustrations/plata-guardada.svg` | 480×360 | cream/white | Spot ≥320 px en página; el reloj-candado nunca se tapa con texto |
| `illustrations/recojo-ofelta.svg` | 480×360 | paper/white | El check verde no se recorta: es el “sí, es tuyo” |

Trazo: tinta `#17251D` 6–7 px a estas escalas, rellenos planos de paleta v2, cero degradados. Texto dentro del SVG: solo precios (“S/52”) y numeración 1-2-3 en Anton; ninguna frase.

---

## 11. Descrito pero no construido todavía (honesto)

- **Panel asociación/distribuidora (P-01…P-07):** especificado en IA.md, sin UI. Hoy la “asociación” es copy de landing.
- **Animación del sendero del hero** (dibujo progresivo del camino y caída de etiquetas): especificada en §7; hoy el hero es SVG estático + widget con intervalo.
- **Logo monocromo** y **OG/share images**: pendientes de archivo (ver §2).
- **Modo oscuro de app:** no existe por diseño (la superficie bodeguero es clara siempre, por sol de mostrador). Las secciones oscuras de landing son telones, no un tema.
- **Recuperación de cuenta** (flujo “perdí mi celular”): respondida en FAQ con prosa (“tu campeón puede ayudarte”), **sin pantalla ni flujo** implementado.
- **Offline real:** el microcopy “queda guardado en tu teléfono” está escrito en specs; la app actual no tiene cola offline implementada (el error de red sale como alerta y reintento manual).
- **Glosario en producto** (“¿Qué es…?” tipo Genomap): no existe; la ayuda hoy es B-07 declarada + nota al pie del paso 1.
- **Capturas del panel y de estados de error reales de la app:** las capturas de `design/screenshots/` cubren landing hero/mecanismo y app inicial; no hay capturas de confirmar/listo/error en vivo (ver AUDIT).

*OFELTA v3 — la escalera de la madrugada: toldo, cajas que se juntan y etiquetas que bajan. La ilustración explica; el texto solo nombra.*
