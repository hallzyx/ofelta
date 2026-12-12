# OFELTA — Sistema de diseño

**Producto:** compras agrupadas para bodegueros peruanos. Varias bodegas se juntan a un pedido mayorista; el precio baja por tramos según cuántas entran (S/52 → S/46 → S/41 por caja); si no se alcanza el umbral mínimo, todo se devuelve automáticamente.

**Audiencia de diseño (no negociable):** bodeguero de 40–60 años, manos ocupadas, lee español bien pero necesita letra grande, usa Yape a diario, desconfía de lo desconocido. Cadena de riesgo que el diseño existe para romper:

> **miedo → desconfianza → abandono**

Por eso en la superficie del bodeguero **nunca** aparecen: *wallet, seed, hash, blockchain, token, claim, staking, USDC, XLM*. Todo es **soles, pedido, plaza y precio**. La tecnología va por detrás (cuenta con huella, registro compartido, conversión automática); la interfaz habla el idioma del mercado mayorista.

Este documento es el sistema de diseño. No incluye pantallas implementadas ni contratos: es la base sobre la que el agente principal construye después. Archivos: `frontend/public/logo-ofelta.svg`, `frontend/public/logo-ofelta-icon.svg`, `frontend/src/styles/tokens.css`.

---

## 1. Concepto de marca

### El nombre: OFELTA

Juego de palabras con dos capas:

1. **OFERTA** — lo que el bodeguero reconoce al instante: una oferta de precio mayorista.
2. **Δ (delta) = baja** — la “delta” es el símbolo de cambio; en OFELTA la letra distinta (la **L** de la sílaba final y la **A triangular** del wordmark) marca ese cambio: el precio **baja**.

Lectura interna de la marca: *OFERTA + Δ de baja*. El nombre se pronuncia como se lee en el mercado (“ofelta” suena a oferta dicha en voz alta en un puesto), y el logotipo remata el chiste visual sin necesidad de explicar nada.

### El isotipo: precio que baja juntándose

Tres bloques-escalón descienden de izquierda a derecha dentro de un azulejo verde toldo, atravesados por una flecha naranja en diagonal descendente.

- **Los escalones** son, a la vez: una escalera de precios (cada tramo es más bajo), cajas apiladas de mercadería, y el toldo de un puesto de mercado reducido a geometría pura.
- **La flecha** declara el resultado: el precio baja.
- **La lectura sin texto:** alguien que nunca leyó “OFELTA” entiende en un vistazo “esto baja de precio” — el único mensaje que la marca necesita decir a 2 metros en un mostrador.

Reglas del isotipo:

- Nunca rotar, estirar ni añadir gradientes, brillos, monedas, candados ni cadenas (cliché cripto prohibido en toda la marca).
- El azulejo verde `#146B45` es el fondo por defecto; sobre foto oscura se permite versión sin azulejo con escalones en tinta.
- Versión monocromo: todo el isotipo en `--color-ink` sobre claro, o en papel sobre oscuro. La flecha naranja solo existe en la versión a color.
- Tamaño mínimo digital: **24 px** (favicon). Por debajo de 32 px, usar solo los escalones gruesos sin flecha (variante favicon simplificada, no incluida en esta entrega).
- Espacio libre mínimo: la altura de un escalón en los cuatro lados.

### Wordmark

`OFELT` + **A naranja** (`--color-price #D9480F`). La A triangular evoca el Δ sin dibujarlo: la última letra es la baja de precio. En monocromo toda la palabra va en un solo color. En producción tipográfica, convertir el texto a paths antes de imprimir.

---

## 2. Research: patrones de apps de pago peruanas → traducción OFELTA

No se copia ninguna marca (ni colores morados de Yape, ni assets de Plin u otra billetera). Se traducen **patrones de interacción que el usuario ya aprendió en su vida diaria**, a un lenguaje visual propio, cálido de mercado.

| Patrón que el usuario ya conoce | Traducción en OFELTA |
|---|---|
| **Monto gigante en el centro** de la pantalla (en Yape el importe ocupa el centro al pagar/cobrar) | El **precio por caja** es el elemento más grande de la pantalla de detalle (`--text-price-hero` / `--text-price`), siempre en soles, siempre con el precio anterior tachado al lado: “S/41 ~~S/52~~” |
| **Un botón primario enorme pegado abajo** (pulgar, sin buscar) | Una sola acción primaria por pantalla, botón de **64 px** fijo abajo (`--touch-primary`), etiqueta en verbo de mercado: *Guardar mi plaza*, *Confirmar pedido* |
| **Confirmación con check grande** y mensaje de éxito sin tecnicismos | Pantalla de éxito = check enorme en verde + **una frase de estado con datos concretos**: “Plaza guardada ✓ · Faltan 4 bodegas · Cierre viernes 18:00” |
| **Contactos/negocios con nombre claro** y foto/inicial grande | Bodegas y pedidos se listan siempre con **nombre de la bodega en negrita grande** e inicial en círculo de color; nunca códigos ni direcciones |
| **Confirmar con huella/patrón** como gesto de confianza ya aprendido | Confirmaciones con passkey (huella o patrón del celular, fallback visible desde el primer intento) — nunca contraseñas escritas |
| **Estados simples en palabras de negocio** (“pagado”, “recibido”) | Estados en lenguaje de mercado: *Guardada · Faltan X bodegas · Se juntó el pedido · Te devolvemos el viernes* |
| **Flujo de 2–3 pasos por tarea**, nada de menús profundos | Cada tarea = una pantalla, un paso, un botón. Lo demás es anterior/siguiente |

Principio rector derivado: **si el bodeguero tiene que aprender algo nuevo para usar OFELTA, el diseño falló.** Todo lo nuevo se envuelve en un gesto que ya conoce (abrir un link de WhatsApp, tocar su huella, leer un precio en soles).

---

## 3. Paleta final

Inspiración: **toldo de mercado + papel de cuaderno + caja de madera**, con contraste serio para lectura a pleno sol de mostrador. Fondo claro por defecto en la app del bodeguero; nunca texto sobre fotos.

| Token | Hex | Rol | Contraste verificado |
|---|---|---|---|
| `--color-paper` | `#FFFBF0` | Fondo principal app | — |
| `--color-white` | `#FFFFFF` | Tarjetas | — |
| `--color-cream` | `#FFF3DC` | Fondo alterno, pedido activo | — |
| `--color-sand` | `#F3E9D2` | Bordes suaves, separadores | decorativo |
| `--color-ink` | `#17251D` | Texto principal | **15,40:1** sobre paper (AAA) |
| `--color-ink-soft` | `#3D4A42` | Texto secundario de apoyo (≥17 px) | AA sobre paper para texto grande/apoyo |
| `--color-market` | `#146B45` | Verde toldo: primario, OK, isotipo | **6,52:1** con blanco encima (AA) |
| `--color-market-dark` | `#0B4A2F` | Hover/pressed, wordmark | **10,32:1** con blanco (AAA); 9,98:1 sobre paper |
| `--color-market-tint` | `#DCE8DD` | Fondos de estado confirmado | con ink: AA |
| `--color-price` | `#D9480F` | Naranja precio: monto gigante, flecha, A del logo | **4,16:1** sobre paper → **solo texto grande** (≥24 px o negrita ≥19 px, AA-large) |
| `--color-price-dark` | `#B33E08` | Precio en texto normal | **5,63:1** sobre paper (AA) |
| `--color-price-tint` | `#FFE8D6` | Fondo zona de precio | con price-dark: AA |
| `--color-amber` | `#E8A317` | Acento madera/ámbar gráfico | 7,34:1 sobre ink; **nunca texto sobre claro** |
| `--color-amber-bright` | `#F28C28` | Flecha del isotipo (gráfico) | decorativo |
| `--color-error` | `#B42318` | Error/destructivo | **6,36:1** sobre paper (AA) |
| `--color-error-tint` | `#FDEAEA` | Fondo de error suave | con error: AA |
| `--color-warning-ink` | `#7A4A00` | Texto de aviso (“faltan 4 bodegas”) | **6,72:1** sobre warning-tint (AA) |
| `--color-warning-tint` | `#FEF3C7` | Fondo de aviso | — |
| `--color-focus` | `#B33E08` | Anillo de foco 3 px + offset | visible sobre cualquier fondo claro |

Reglas de uso: el naranja “precio” nunca baja de 19 px en negrita; el éxito es siempre verde toldo (no azul); el estado nunca se comunica solo con color (siempre texto + ícono), porque a pleno sol y con daltonismo el color solo no basta.

---

## 4. Tipografías

| Uso | Familia | Pesos | Justificación para 45+ años |
|---|---|---|---|
| **Titulares de landing** | **Fraunces** (serif cálida, 900) | 900 | Voz editorial de mercado/feria: titulares de afiche. **Solo marketing**; jamás en la app del bodeguero (una serif novedosa frena el escaneo rápido) |
| **UI bodeguero + panel** | **Nunito** (sans redondeada) | 400 / 600 / 700 / 800 / 900 | Altura-x grande, formas abiertas, `a` y `g` distinguibles, diacríticos correctos (ñ, ¡, ¿, tildes). Es la fuente “de diálogo”: parece hablada, no técnica. Cuerpo mínimo **18 px** |
| **Datos/códigos en panel** | **IBM Plex Mono** | 500 / 600 | Timers, IDs de pedido, montos de liquidación en el panel de asociación. Nunca en la app del bodeguero |

Invariantes de legibilidad (45+ años, luz de sol, una mano ocupada):

- Cuerpo app: **18 px** (`--text-body`), interlineado **1,45**. Piso absoluto en apoyo: **17 px** (`--text-small`). Nada menor en superficie bodeguero.
- Números siempre con `font-variant-numeric: tabular-nums` para que el precio no “baile” al actualizarse.
- Ancho de línea en landing: 55–70 caracteres. En app: una idea por línea.
- Nada de texto en versalitas, ni tracking negativo, ni texto sobre foto. El precio va **siempre** sobre fondo claro sólido.

---

## 5. Iconografía

Trazo único y reconocible a 24 px: **stroke 2,5 px, esquinas redondas, sin rellenos salvo el check de éxito**. Estilo “Letra de mercado dibujada con línea gruesa”.

| Ícono | Significa | Cuándo |
|---|---|---|
| Escalones descendentes | “el precio baja” | Logo, tarjetas de precio, estado “ya bajó a S/46” |
| Caja de mercadería | pedido/producto | Listas de pedidos e ítems |
| Toldo de puesto | bodega/punto de recojo | Mi bodega, punto de entrega |
| Grupo de toldos/personas simple | “cuántas bodegas van” | Progreso “Faltan 4 bodegas” |
| Check grande en círculo verde | “guardado/confirmado” | Éxitos (nunca un check chico como único feedback) |
| Reloj de cierre | “cierra el viernes 18:00” | Toda fecha límite, siempre con texto al lado |
| Flecha circular de retorno | “te devolvemos” | Estado de reembolso por umbral no alcanzado |
| Teléfono con huella | “confirma con tu huella” | Botones de confirmación (refuerzo, nunca sustituye al texto) |
| Triángulo de aviso | “ojo con esto” | Avisos no bloqueantes, con texto del warning |

Prohibidos: monedas virtuales, cadenas de bloques, candados genéricos, cohetes, brillos “IA”, cualquier símbolo que sugiera cripto-especulación.

---

## 6. Voz y microcopy (español simple)

Tono: **el del campeón de la asociación explicando en persona.** Frases cortas, verbos conocidos, ninguna palabra nueva que aprender. Si una frase necesita explicación, se reescribe.

| Decir en OFELTA | Nunca decir |
|---|---|
| Guardar mi plaza | Confirmar transacción |
| Tu plata está guardada | Fondos en escrow/wallet |
| Faltan 4 bodegas para el precio S/41 | Umbral de activación no alcanzado |
| Se juntó el pedido ✓ | Orden ejecutada on-chain |
| Te devolvemos el viernes 18:00 | Reclama tu refund (claim) |
| S/41 por caja | 41 USDC |
| Confirma con tu huella | Firma la transacción |
| No se guardó. Toca otra vez — tu plata no se movió | Error de red (código) |

Reglas:

1. **Un botón = un verbo de mercado** + consecuencia si aplica: “Guardar mi plaza · S/600”. El monto va en el botón o inmediatamente encima, nunca escondido en el paso siguiente.
2. **Los errores culpan al sistema, no al usuario:** “No se guardó. Toca otra vez, tu plata no se movió.” Nunca “huella inválida” a secas si existe fallback: “…prueba con tu patrón”.
3. **Toda fecha límite lleva día y hora**: “cierra el viernes 18:00”, jamás “en 2 días”.
4. **Todo monto lleva moneda y unidad**: “S/41 por caja”, nunca números solos.
5. El panel de asociación sí puede usar términos de negocio (“liquidación”, “pedido cerrado”), pero mantiene soles y verbos simples.

---

## 7. Heurísticas de Nielsen mapeadas a pantallas

| # | Heurística | Aplicación concreta en OFELTA |
|---|---|---|
| 1 | **Visibilidad del estado del sistema** | B-02 muestra siempre el estado en una frase: “Tu plaza está guardada · Faltan 4 bodegas · Cierra viernes 18:00”. El precio baja con aviso animado + texto “Bajó a S/46” (nunca solo color). P-04 muestra checklist de cierre en vivo |
| 2 | **Coincidencia sistema–mundo real** | Vocabulario de mercado mayorista: *plaza, caja, tramo, juntarse, recojo*. Montos en soles con “S/” delante. Fechas con día de semana |
| 3 | **Control y libertad del usuario** | Antes del cierre: “Salir sin guardar” visible en B-03 y “Quitar mi plaza” en B-05 con confirmación simple. Nada irreversible sin una pantalla de lectura de vuelta |
| 4 | **Consistencia y estándares** | El botón primario siempre abajo, mismo lugar, mismo verde, mismo alto (64 px) en toda la app. El gesto de confirmar es siempre huella/patrón. La tarjeta de pedido tiene siempre la misma estructura (producto → precio gigante → faltan X → cierre) |
| 5 | **Prevención de errores** | B-03 lee de vuelta antes de confirmar: nombre de la bodega, producto, cantidad y monto total en una frase (“Bodega Quispe · 3 cajas de aceite · S/123”). El botón de confirmar se deshabilita durante el envío (anti doble toque) |
| 6 | **Reconocimiento antes que recuerdo** | B-01/B-05 listan pedidos con nombre grande y estado; el bodeguero **elige** su bodega de una lista con inicial en círculo, nunca teclea su cuenta. “Repetir mi pedido de la semana pasada” en un toque (B-05) |
| 7 | **Flexibilidad y eficiencia** | Panel asociación: atajos de teclado y exportación en P-06. Bodeguero: botón “El mismo de la semana pasada” tras el primer pedido. El campeón puede pre-cargar el pedido de la zona (P-02) para que el bodeguero solo confirme |
| 8 | **Estética y diseño minimalista** | Una acción primaria por pantalla. La pantalla de detalle (B-02) tiene máximo: producto, precio gigante, faltan X, fecha de cierre, botón. Nada más compite |
| 9 | **Ayuda a reconocer/recuperarse de errores** | Mensajes con culpa en el sistema + siguiente paso concreto (ver §6). Fallo de huella → ofrece patrón en el mismo momento, no tras un error genérico. Sin conexión → “Queda guardado en tu teléfono, se envía solo cuando vuelva la señal” (borrador local declarado) |
| 10 | **Ayuda y documentación** | B-07 “Habla con tu campeón” (botón que abre WhatsApp) + ayuda de 3 líneas integrada en B-02 (“¿Cómo baja el precio? Entran bodegas → baja el tramo → el viernes se cierra”). Nada de manuales |

---

## 8. Arquitectura de información y mapa de pantallas

Tres superficies con un solo lenguaje visual. La app del bodeguero manda en legibilidad; el panel puede ser más denso (usuario experto, escritorio).

### Landing pública (L) — convencer sin pedir nada

| ID | Pantalla | Propósito |
|---|---|---|
| L-01 | Hero | “Juntos compramos más barato” + ejemplo vivo: precio que baja S/52→S/46→S/41 según entran bodegas (demo animada) + CTA “Quiero participar” |
| L-02 | Cómo funciona | 3 pasos con íconos: *Te juntas → Baja el precio → Recoges tu mercadería* |
| L-03 | Para bodegueros y ambulantes | Problemática en su idioma: “comprar de a pocos sale más caro” |
| L-04 | Tu plata está guardada | Seguridad en simple: dónde queda la plata, cuándo se devuelve, fecha exacta si no se junta el pedido |
| L-05 | Para asociaciones y distribuidoras | Panel, tramos por volumen, pago adelantado garantizado |
| L-06 | Preguntas con miedo | FAQ honesta: “¿Qué pasa si no llegamos?” “¿Necesito saber de tecnología?” “¿Y si pierdo el celular?” |
| L-07 | Registro | Solo dos caminos: link de WhatsApp del campeón o formulario mínimo (nombre de bodega + celular) |

### App del bodeguero (B) — un paso por pantalla

| ID | Pantalla | Contenido esencial |
|---|---|---|
| B-01 | Inicio | Pedidos abiertos hoy en tu zona (máx. destacado: 1 pedido con precio gigante), acceso a “Mis pedidos” |
| B-02 | Detalle del pedido | Producto, precio actual gigante con anterior tachado, barra “Faltan 4 bodegas”, fecha de cierre, botón *Guardar mi plaza* |
| B-03 | Confirmar | Lectura de vuelta: bodega, producto, cantidad, total en soles grandes. Botón *Sí, guardar mi plaza* + “Salir sin guardar” |
| B-04 | Plaza guardada | Check enorme + frase de estado completa (plaza ✓, faltan X, cierre viernes 18:00) |
| B-05 | Mis pedidos | Activos e historial: estado en palabras simples, “Repetir el de la semana pasada”, “Quitar mi plaza” antes del cierre |
| B-06 | Avisos del pedido | Cambios de precio (“Bajó a S/46”), cierre próximo, resultado (se juntó / te devolvemos el viernes) — dentro de la app, sin depender de que lea notificaciones |
| B-07 | Ayuda | “Habla con tu campeón” (WhatsApp), ayuda de 3 líneas, qué hacer si la huella no lee |
| B-08 | Mi bodega | Nombre del negocio, mi número, punto de recojo. **Sin** ajustes de wallet ni claves: no hay nada técnico que configurar |

### Panel asociación/distribuidora (P) — escritorio, usuario experto

| ID | Pantalla | Contenido esencial |
|---|---|---|
| P-01 | Tablero | Pedidos abiertos/cerrados, bodegas dentro, monto juntado, alertas de umbral |
| P-02 | Crear pedido | Producto, tramos de precio, umbral mínimo, fecha/hora de cierre, punto de entrega |
| P-03 | Participantes | Bodegas dentro con montos (tabla densa permitida, ≥16 px), estado de pago de cada plaza |
| P-04 | Cerrar pedido | Checklist: umbral alcanzado ✓/✗, total a pagar, botón de ejecución con confirmación de lectura |
| P-05 | Entrega y recojo | Confirmación de entrega por bodega (escaneo/confirmación del punto) |
| P-06 | Reportes | Liquidaciones, reembolsos efectuados, exportación (CSV) para contabilidad |
| P-07 | Bodegas de la zona | Alta por invitación (link/QR para el campeón), datos mínimos, baja de bodegas |

---

## 9. Estados vacío / error / éxito

| Estado | Dónde | Copy + visual |
|---|---|---|
| **Vacío** (sin pedidos hoy, B-01) | Inicio sin pedidos | Ícono de caja toldo + “Hoy no hay pedido en tu zona.” + botón “Avísame cuando haya uno” (única acción). Sin ilustraciones decorativas |
| **Vacío** (sin pedidos en panel, P-01) | Panel sin datos | “Aún no hay pedidos en esta zona.” + botón *Crear el primer pedido* |
| **Cargando** | B-02, P-03 | Esqueleto con bloques color sand (nunca spinner solo, nunca pantalla en blanco); el precio anterior queda visible, no parpadea a cero |
| **Error de conexión** (B-03/B-04) | Al guardar plaza | “No se guardó. Tu plata no se movió.” + botón *Intentar otra vez* + nota “si vuelve la señal, tu pedido queda guardado en el teléfono” |
| **Huella no lee** | Confirmaciones B-03 | Mensaje inmediato en el botón: “Tu huella no leyó. Prueba con tu patrón” (dos caminos visibles siempre) |
| **Éxito** (plaza guardada, B-04) | Confirmación | Check verde gigante + frase de estado completa en 18 px: “Plaza guardada ✓ · Faltan 4 bodegas · Cierra el viernes 18:00 · Te avisamos acá” |
| **Éxito** (pedido juntado, B-06) | Cierre con umbral | Check grande + “Se juntó el pedido. Recoge tu mercadería el lunes en el punto de la asociación.” Sin emojis en la UI productiva |
| **Reembolso** (umbral no alcanzado, B-06) | Cierre sin umbral | “No llegamos a las 30 bodegas. Te devolvemos S/600 el **viernes 18:00**.” Fecha y monto siempre explícitos; estado intermedio “Devolución en camino” si aplica |
| **Error en panel** (P-04) | Al ejecutar cierre | Mensaje con causa y salida: “Faltan 3 bodegas para el umbral. Puedes esperar al cierre o extender el plazo.” |

Regla transversal: **ningún estado se comunica solo con color** ni solo con movimiento; siempre texto en lenguaje de mercado.

---

## 10. Reglas de accesibilidad (obligatorias)

- **Táctil:** todo target ≥ **48 × 48 px**, separación entre targets ≥ **12 px**. Botón primario: **64 px** de alto, ancho completo de la columna, en zona de pulgar (abajo). Filas de pedido/contacto: ≥ 56 px.
- **Texto:** app del bodeguero ≥ **17 px** siempre (cuerpo 18 px), interlineado 1,45. Landing: cuerpo 18 px; solo textos legales en 16 px.
- **Contraste:** AA mínimo en todo texto (tabla §3). El precio en naranja `#D9480F` solo en tamaño grande; en texto normal usar `#B33E08`. Foco visible: outline **3 px** `#B33E08` con offset 3 px, nunca solo cambio de fondo.
- **Sol de mostrador:** fondos claros sólidos por defecto; prohibido texto sobre fotos o sobre la imagen del toldo del hero fuera de la landing (y ahí solo titular Fraunces grande sobre overlay oscuro verificado).
- **Una mano ocupada:** la acción principal siempre alcanzable con el pulgar (abajo); progreso y errores arriba en texto grande. Nada de gestos obligatorios escondidos (sin “ desliza para confirmar” como único camino: siempre hay botón).
- **Color nunca único:** estados con ícono + texto; precio que baja con flecha/texto “bajó a…”, no solo cambio de color.
- **Movimiento:** respetar `prefers-reduced-motion` (tokens lo anulan a 0 ms). La animación de precio descendente es informativa, no decorativa: si se desactiva, el texto “Bajó a S/46” sigue presente.
- **Lectores de pantalla:** todo ícono con texto alternativo funcional; el check de éxito se anuncia con su frase de estado completa, no como “imagen”.
- **Zoom del navegador hasta 200 %** sin perder el botón primario (barra inferior fija con `padding-bottom` seguro).

---

## 11. Componentes semilla (derivados de los patrones §2)

Solo como especificación para quien implemente; esta entrega no los construye.

- **Precio gigante:** monto en `--text-price-hero`, tabular, `--color-price` si ≥24 px, con precio anterior tachado en `--color-ink-soft`.
- **Barra “Faltan X bodegas”:** progreso segmentado por bodegas (puntos, no barra fina): cada punto = una bodega; texto siempre presente.
- **Botón primario inferior:** 64 px, fondo `--color-market`, texto blanco 20 px 800, sombra `--shadow-primary` (se hunde 3 px al presionar).
- **Check de éxito:** círculo verde 96 px con check blanco grueso + frase de estado debajo, sin botón de cierre inmediato (el usuario lee, luego avanza).
- **Tarjeta de bodega:** inicial en círculo `--color-market-tint`, nombre 20 px 800, subtítulo de zona en 17 px.
- **Aviso ámbar:** fondo `--color-warning-tint`, texto `--color-warning-ink`, ícono de triángulo — reservado para “faltan pocas bodegas / cierra pronto”.

---

*OFELTA — sistema de diseño v1. Paleta, tipografías y tokens en `frontend/src/styles/tokens.css`; isotipo y logo en `frontend/public/`.*
