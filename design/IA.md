# OFELTA — Arquitectura de información

Tres superficies, un solo lenguaje. La landing cuenta una historia en 5 actos; la app del bodeguero ejecuta un paso por pantalla; el panel (especificado, **no construido**) opera el pedido. Presupuesto cognitivo por pantalla = contrato para implementar: si una pantalla nueva no cabe en su presupuesto, no se agrega el elemento — se parte la pantalla.

## 1. Mapa de la landing (5 actos + cierre)

| Acto | ID | Titular exacto | Dibujo que explica | Una sola idea |
|---|---|---|---|---|
| Hero | L-01 | «JUNTOS BAJA. SOLO, NO.» | `hero-ofelta.svg` (escalera de etiquetas) | Juntarse baja el precio |
| Problema | L-02 | «DE A POCOS, PAGAS DE MÁS.» | Etiqueta S/52 “COMPRANDO SOLA” | Comprar solo sale caro |
| Mecanismo | L-03 | «SE JUNTAN. BAJA. RECOGES.» | `mecanismo-ofelta.svg` (3 viñetas + devolución) | El ciclo completo, sin leer |
| Tu plata | L-04 | «TU PLATA NO SE SUELTA HASTA QUE SE JUNTE.» | `plata-guardada.svg` | Custodia con fecha de vuelta |
| Recojo | L-05 | «EL LUNES, TU CAJA.» | `recojo-ofelta.svg` | La mercadería llega a tu punto |
| Distribuidora | L-06 | «TU CAMIÓN SALE LLENO. TU PAGO, SEGURO.» | — (telón oscuro, etiquetas mono) | Volumen sin fiado incobrable |
| Preguntas | L-07 | «LO QUE TODOS PREGUNTAN.» | — | Miedos respondidos con fecha y monto |
| Cierre | L-08 | «MAÑANA BAJA OTRA VEZ.» | Festón + campo | Volver mañana al pedido de hoy |

Nav (header sobre field): CÓMO BAJA · TU PLATA · RECOJO · PREGUNTAS + CTA ámbar “Guardar mi plaza”. En móvil <860 px los enlaces desaparecen y queda logo + CTA (verificado en captura).

## 2. App del bodeguero (implementada hoy en `App.tsx`)

Flujo lineal de 4 pasos visibles; no hay navegación por tabs ni menú: se avanza con el botón primario y se retrocede con “Salir sin guardar” / “Ver el pedido”.

| Paso | Pantalla | Elementos visibles (máx.) | Acción primaria única | Criterio de aceptación verificable |
|---|---|---|---|---|
| 1 | Tu bodega: nombre + crear cuenta (huella o demo PC) | 6 (título, label, input, botón, nota huella/patrón, botón demo) | “Crear mi cuenta con huella” 64 px | Input ≥64 px alto, texto ≥18 px; sin cuenta el paso 2 no confirma |
| 2 | Pedido abierto: precio gigante, dots, tramos, cantidad | 9 (label, precio, dots, estado, cierre, 3 tramos, stepper+total, primario) | “Guardar mi plaza” 64 px | Precio en soles tabular ≥48 px; “Faltan N” siempre con texto; stepper 64×64 con aria-label |
| 3 | Confirmar: lectura de vuelta | 5 (bodega+producto, monto hoy, nota devolución, primario, ghost) | “Sí, guardar mi plaza” / “Confirmar con tu huella” | Monto y consecuencia (qué vuelve y cuándo) visibles **antes** del toque final |
| 4 | Plaza guardada | 3 (check 96 px, frase de estado, ghost volver) | “Ver el pedido” (ghost) | Frase completa con bodegas dentro + fecha de cierre; `aria-live` anuncia el éxito |

**Presupuestos transversales (app):** 1 acción primaria por pantalla · targets ≥48 px (primario 64 px) · texto ≥17 px siempre · máximo 5 tamaños de fuente por pantalla · cero términos técnicos en la superficie (wallet/hash/USDC prohibidos).

## 3. Panel asociación/distribuidora (especificado, NO construido)

| ID | Pantalla | Propósito | Presupuesto |
|---|---|---|---|
| P-01 | Tablero | Pedidos abiertos/cerrados + alertas de umbral | 1 tabla, ≤8 filas visibles sin scroll |
| P-02 | Crear pedido | Producto, tramos, umbral, cierre, punto de entrega | Formulario en 1 vista; confirmar con lectura de vuelta igual que B-03 |
| P-03 | Participantes | Quién puso cuánto (montos en soles) | Tabla densa permitida; ≥16 px |
| P-04 | Cerrar pedido | Checklist umbral→pago, ejecución con doble confirmación | La acción de ejecutar exige lectura de vuelta (total + destino) |
| P-05 | Entrega/recojo | Confirmación por bodega | Botón por fila ≥48 px |
| P-06 | Reportes | Liquidaciones y devoluciones, export CSV | Sin acciones primarias: solo lectura/descarga |
| P-07 | Bodegas de la zona | Alta por invitación (link/QR del campeón) | Alta = nombre + celular + invitación; nada técnico |

## 4. Flujos clave

**Guardar plaza (feliz):** B-01 héroe/landing CTA → B-02 detalle con precio vivo → toque **Guardar mi plaza** → B-03 lectura de vuelta → huella/patrón → B-04 plaza guardada con frase de estado. Si el precio baja después, B-06 avisa en la misma app: “Bajó a S/46”.

**Devolución si no se junta (rama siempre visible):** al cierre (fecha/hora en B-02 desde el primer momento), si el conteo < umbral: el dinero vuelve automáticamente; B-06 lo anuncia con **monto y fecha exactos** (“Te devolvemos S/600 el viernes 18:00”) y B-05 (“Mis pedidos”) muestra el estado “devuelta” en palabras simples. La rama se dibuja también en el diagrama de la landing (franja inferior de `mecanismo-ofelta.svg`), no solo en FAQ.

**Recuperar cuenta (declarado, sin flujo):** la FAQ promete “tu campeón puede ayudarte a recuperarla”. Hoy **no existe** pantalla de recuperación: es el pendiente IA-03 de HANDOFF. Especificación mínima mientras tanto: el campeón re-emite la invitación al nuevo dispositivo y la huella nueva se registra sin tocar el historial de plazas (que vive en el pedido, no en el teléfono).

**Invitar bodega (campeón):** P-07 genera link/QR → la bodeguera abre en su celular → paso 1 con ayuda en persona la primera vez. El link es el canal; no hay tienda de apps.
