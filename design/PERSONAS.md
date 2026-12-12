# OFELTA — Personas

Cuatro personas derivan cada decisión de diseño. La primera viene de una **simulación rol-play** ejecutada en la conversación de diseño (subagente `bodeguero-persona`): es una interpretación informada por el contexto real del fundador (familia bodeguera, trabajo ambulante), **no** una entrevista con un bodeguero real. Está marcada como tal en cada ficha. Validarla con personas reales es tarea de HANDOFF.

---

## P1 · Miguel Ángel Quispe Torres, 54 — el bodeguero *(de la simulación)*

- **Contexto:** Bodega Quispe, esquina en San Juan de Lurigancho, 18 años. Antes ambulante en mercados: sabe lo que cuesta comprar de a pocos y lo que duele madrugar al mayorista. La bodega sostiene a la familia.
- **Dispositivo:** Samsung Galaxy A14. Huella lateral que **falla por manos resecas** de cargar cajas (en la simulación falló 2 veces seguidas y lo salvó el patrón). Datos móviles limitados; WiFi de la bodega. Lentes para leer de cerca; letras chicas lo cansan.
- **Cuentas:** Yape lo maneja a diario (cobra con QR/parlante). Su correo Google lo creó su hijo Diego: **no recuerda la contraseña** y vive con la sesión abierta. Desconfía de links porque conoce las estafas de capturas falsas de Yape.
- **Miedos (en su voz):** *“¿Dónde queda mi plata exactamente? ¿La agarra el campeón? ¿Y si pierdo el celular?”* Si algo demora con clientes en cola, abandona.
- **Pantalla suya crítica:** B-01/B-02 (registrarme y ver el precio). En la simulación abandonó el flujo con Google en menos de un minuto y completó el de huella con ayuda del patrón.
- **Qué exige del diseño:** cero contraseñas que recordar, huella **o patrón** sin callejones, montos en soles gigantes, y la fecha de devolución siempre a la vista.

## P2 · Rosa Quispe, 51 — la esposa que abre la tienda

- **Contexto:** atiende la bodega las mañanas mientras Miguel compra mercadería. Lleva la caja y el fiado en un cuaderno. Es quien firma menos pantallas y quien más rápido detecta un precio raro.
- **Dispositivo:** el mismo Android familiar en turnos + su propio celular básico con Yape. Menos paciente con menús que Miguel; más directa: si no entiende en 5 segundos, deja el teléfono y atiende.
- **Miedos:** que le cobren dos veces, que el pedido “se pierda” sin papel que lo pruebe. Valora el comprobante simple (el check grande + la frase de estado) más que cualquier explicación.
- **Pantalla suya crítica:** B-04 (plaza guardada) y B-05 (mis pedidos): necesita ver en una frase *cuánto puso, cuándo cierra y qué día le devuelven si no se junta*.
- **Qué exige del diseño:** estados en palabras de cuaderno (“guardada”, “te devuelven el viernes”), sin chips ambiguos ni grises técnicos.

## P3 · El campeón de la asociación, 47 — el que recluta

- **Contexto:** bodeguero mayor del mercado/zona, lleva la lista de puestos y organiza el pedido grupal en persona (grupo de WhatsApp, avisos en papel en el mercado). Es el canal de onboarding: OFELTA llega a las bodegas por su link, no por una tienda de apps.
- **Dispositivo:** Android con datos, WhatsApp todo el día, laptop vieja para descargar reportes los domingos.
- **Miedos:** que el proyecto lo haga quedar mal si la plata se pierde o el reembolso se demora. Su reputación es su capital.
- **Pantalla suya crítica:** P-07 (invitar bodegas) y P-04 (cerrar el pedido con checklist). Necesita ver, sin pedirle a nadie, cuántas bodegas van y cuánto se juntó.
- **Qué exige del diseño:** link/QR para repartir sin explicar tecnología; una vista de “faltan N” que pueda leer en voz alta en la asamblea.

## P4 · La distribuidora (área comercial), 38 — la que pone el precio

- **Contexto:** coordina rutas de reparto a bodegas de una zona. Hoy vende de a pocos, con fiado informal e incobrable ocasional. Le interesa volumen juntado + pago adelantado garantizado.
- **Dispositivo:** laptop con ERP + celular. Usuario experto: tablas densas y exportación le son naturales.
- **Miedos:** que el “pedido juntado” no se pague completo o llegue con reclamos sin registro de quién confirmó qué.
- **Pantalla suya crítica:** P-02/P-04 (publicar tramos y ejecutar el cierre) y P-06 (reportes para contabilidad).
- **Qué exige del diseño:** tramos publicados inalterables una vez abierto el pedido, checklist de cierre legible por cualquiera de su equipo, y trazabilidad por bodega (quién puso cuánto) sin depender de capturas de chat.

---

## Mapa persona → pantalla crítica → criterio de aceptación

| Persona | Pantalla crítica | Aceptación verificable |
|---|---|---|
| Miguel (P1) | B-01 registrarse · B-02 precio | Registro ≤3 min con ayuda la primera vez; huella **o patrón** sin callejón sin salida; precio en soles ≥48 px |
| Rosa (P2) | B-04 guardada · B-05 mis pedidos | Una frase responde cuánto/cuándo/devolución sin tocar nada más |
| Campeón (P3) | P-07 invitar · P-04 cerrar | Link/QR generado en ≤1 min; “faltan N” visible sin abrir un detalle |
| Distribuidora (P4) | P-02 tramos · P-06 reportes | Tramos publicados cerrados a edición tras abrir; CSV exportable con montos por bodega |
