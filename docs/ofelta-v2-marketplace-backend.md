# OFELTA v2.0 — Marketplace de colectas + backend simulador (demo)

Estado: propuesta para implementar. Origen: brainstorm del cliente (voz, desordenada a propósito).
Regla de oro: la simulación de bodegueros SOLO existe en modo demo. En producción el backend
jamás crea participantes falsos; sin flag de demo encendido, el motor de llenado no corre.
Alcance aprobado por el cliente: MVP para hackathon, simulado por diseño, pero SIN atajos
de calidad: la experiencia del usuario debe sentirse pulida y real (nada "a la paporreta").

## 1. Qué cambia respecto de v1

v1 (actual): una sola orden (#1) en testnet, una sola cuenta visible (la del usuario),
los demás participantes son depósitos previos del equipo. No hay backend propio.

v2: marketplace de ofertas + backend propio (Node TS + SQLite) que:
- Publica ofertas de distribuidoras afiliadas (y permite al usuario crear la suya).
- Mantiene una bolsa de wallets reutilizables, fondeadas con token propio USDZ.
- Tras el ingreso del usuario real, suma bodegueros de la bolsa uno a uno,
  cada 1-2.5 s, hasta llenar los slots, emitiendo eventos a la UI ("en cola").

## 2. Actores

- Bodeguero (usuario real): entra con passkey (o sin huella en PC), se une a una oferta
  o crea una colecta, paga su parte con su wallet.
- Distribuidora/socio: publica ofertas (en v2-demo: sembradas por backend/catalogo;
  panel de distribuidora = fase 2).
- Backend: organizer de ordenes, emisor USDZ, pool de wallets simuladas, scheduler.

## 3. Flujos

### A. Unirse a una oferta existente (marketplace)
1. Usuario inicia sesion con passkey.
2. Ve el catalogo de ofertas: producto, distribuidora, precio por caja por tramo,
   bodegas dentro / faltan, vigencia (la define la distribuidora al publicar:
   2 dias, 7 dias, etc.). Esa vigencia ES la fecha de cierre del escrow.
3. Elige una oferta -> elige cajas -> confirma con huella (paga SOLO su parte).
4. Ritmo aprobado (línea de tiempo):
   - t+0s: pago del usuario confirmado.
   - t+3s: la UI lo redirige a la sala de la oferta: "Ya eres parte de esta oferta".
   - t+6s: tras 3 s de pausa, empieza el llenado.
   - Desde t+6s: entra UNA bodeguera por segundo (~1 s, jitter 0.8-1.4 s),
     cada una con aviso amable tipo "Espera un momento, otras bodegas se
     estan uniendo a tu pedido". Llenar 9 slots toma ~15 s desde el pago.

### B. Crear mi colecta
1. Usuario elige un producto del catalogo (ej. pack de agua 3L) y cuantas cajas.
2. El sistema fija: umbral (ej. 10 bodegas), tramos de precio (desde precio de
   catalogo, con baja al llegar a umbrales intermedios y al umbral maximo)
   y vigencia: la colecta hereda la duracion tipo del producto (defecto demo:
   3 dias). En ofertas de marketplace la vigencia la define la distribuidora
   al publicar y esa misma fecha es el vencimiento del escrow.
3. Usuario es el primero: paga su parte.
4. Mismo motor de llenado del flujo A hasta completar los slots.

Nota de lenguaje: en UI nunca pedido tecnico; siempre "oferta" / "colecta" / "juntada".

## 4. Token USDZ (SAC custom)

- Asset Stellar propio USDZ, emitido por la cuenta del backend (clave solo en .env del server).
- Cantidad ilimitada (mint bajo demanda): elimina el limite del faucet de USDC.
- La UI sigue mostrando SOLES; conversion USDZ<->PEN la administra el backend
  (precios de oferta guardados en PEN, convertidos a USDZ al crear la orden).
- Cada wallet de la bolsa necesita: cuenta fondeada en XLM (reserva + fees, minimo
  ~2 XLM) y trustline a USDZ antes de recibir/mintear. Costo por wallet nueva:
  fondeo inicial unico; al reutilizar, costo ~0.

## 5. Motor de llenado (scheduler)

**Creación perezosa de cuentas/slots (aprobado):** los contadores del catálogo
(«3 dentro») son slots ANUNCIADOS, no wallets todavía. El backend NO crea wallets
al arrancar la aplicación ni al publicar la oferta. Recién cuando un usuario real
se une y paga, el backend materializa: crea la orden on-chain si aún no existe,
toma wallets de la bolsa (crea nuevas solo si la bolsa está vacía) para los
participantes ya anunciados y ejecuta sus commits. El contador visible no salta:
la UI ya mostraba esos 3 + el usuario = 4. Después, el goteo suma los que faltan
(1/segundo, ver ritmo). En producción real la orden nace al publicar y cada
bodeguero entra con su cuenta real; lo perezoso con wallets simuladas es solo demo.

Al confirmarse el pago del usuario real en una oferta con slots libres:
- Ritmo aprobado: el llenado arranca a los 6 s del pago del usuario
  (3 s hasta la sala de la oferta + 3 s de pausa) y luego suma UNA bodeguera
  por segundo (jitter 0.8-1.4 s). Cada ingreso emite evento SSE para el aviso en UI.
- Por cada ingreso: toma una wallet de la bolsa en estado libre y NO usada en
  esta oferta, la fondea en USDZ por `units x precio tramo1`, ejecuta `commit`
  en el contrato (firma server-side), registra participante y emite evento SSE.
- `units` por bodeguero simulado: 1-2 cajas (aleatorio), defecto de simplicidad: 1.
- Reutilizacion: al cerrarse una oferta, sus wallets vuelven a libres para la
  siguiente (una wallet jamas participa dos veces en la misma oferta).
- Si la bolsa se agota: crear wallets nuevas (keypair server-side, guardar secreto
  en SQLite/env, fondear XLM desde cuenta fondeadora) y sumarlas a la bolsa.
- Safety: idempotencia por (oferta, wallet); reintentos con backoff; si un commit
  falla, continuar con el siguiente slot y loguear.

## 6. Backend (Node TS + SQLite)

Tablas sugeridas:
- wallets: id, public_key, secret_enc (o referencia a env), estado (libre/ocupada),
  xlm_balance, usdz_balance, creada_en.
- offers: id, distributor_name, product, units_per_box_texto, tier1_min/price_pen,
  tier2_min/price_pen, tier3_min/price_pen, deadline_ts, contract_order_id,
  token (USDZ), estado (abierta/en_cola/llena/cerrada).
- participants: id, offer_id, wallet_id, units, deposit_usdz, tx_hash, es_real (bool:
  true solo para el usuario que navega; las de la bolsa = false, visible solo en panel admin).
- users: id, wallet_id (passkey), bodega_nombre.
- events: id, offer_id, tipo (joined/filled/closed), payload, creado_en.

API minima:
- GET  /api/offers                 catalogo de ofertas abiertas
- POST /api/offers                 crear colecta (flujo B; precios y fecha los calcula el server)
- POST /api/offers/:id/join        registrar el ingreso del usuario real (su commit va por contrato)
- GET  /api/offers/:id/events      SSE con cada ingreso mientras se llena
- GET  /api/health

Integracion contrato: el backend crea la orden (create_order) con token=USDZ y
tramos en USDZ; el usuario real hace commit con su passkey; la bolsa hace commit
server-side. El conteo visible en UI sale de participants + estado on-chain.

## 7. Estados de UI a disenar

- Catalogo: tarjeta por oferta (distribuidora, producto, precio por tramo visible,
  "X dentro · faltan Y", cierre). CTA unico: "Unirme a esta oferta".
- Sala de espera (“en cola”): slots llenandose en vivo, copy de espera amable,
  sin palabras demo/simulacion/prueba (ver criterio de inmersion ya aplicado en v1).
- Exito al llenarse: mismo patron "Plaza guardada / Se junto".
- Si no se llena antes del cierre: estado de devolucion (contrato ya lo soporta).

## 8. Criterios de aceptacion (guion de pitch, ~2 minutos)

1. Juez entra con passkey, ve >=3 ofertas de distribuidoras distintas.
2. Se une a una oferta incompleta; su pago se confirma en <10 s.
3. En los siguientes ~20 s ve llenarse los slots uno a uno hasta el umbral.
4. Crea su propia colecta desde el catalogo; el sistema le pone fecha y tramos;
   la suya tambien se llena sola tras su pago.
5. Todo el conteo y depósitos quedan verificables en el contrato/explorador.

## 9. Fases

- F1: backend + SQLite + USDZ + bolsa de wallets + scheduler + SSE (flujo A).
- F2: flujo B (crear colecta) + catalogo de productos.
- F3: panel de distribuidora para publicar ofertas (reemplaza el sembrado).
- Produccion: apagar simulacion (flag), rampa PEN real, emision USDZ solo contra respaldo.

## 10. Decisiones cerradas por el cliente

1. Alcance: SOLO demo/MVP de hackathon con simulacion. Produccion real queda fuera;
   el motor de llenado jamas correra ahi. Calidad exigida: pulida, sin atajos.
2. Token: USDZ (se descarto PENZ por confusion con la moneda real).
3. Ritmo: pago -> +3 s sala de la oferta -> +3 s pausa -> 1 bodeguera/segundo
   con aviso de espera. Total ~15 s para llenar 9 slots desde el pago.
4. Vigencia/cierre: la define quien publica la oferta (la distribuidora en
   marketplace; en colectas de usuario, duracion tipo del producto). Esa fecha
   es el vencimiento del escrow: incompleto devuelve, completo paga precio final.
5. Catalogo demo de arranque: 3 ofertas, 2-3 distribuidoras distintas (que no
   dependa de una sola): aceite 1L (actual), agua 3L y una tercera a sembrar.
6. Cajas por bodeguero simulado (default de diseno, ajustable): aleatorio 1-2.
7. Wallets/slots simulados: creacion PEREZOSA al unirse el primer usuario real
   (nada de crear cuentas al arrancar). Ej.: oferta de 5 con "3 dentro" anunciados
   -> el usuario paga (4.º) -> el backend materializa los 3 anunciados reutilizando
   la bolsa -> el goteo suma el faltante en vivo hasta 5.