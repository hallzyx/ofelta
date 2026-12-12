# OFELTA — Juntos compramos más barato

## Demo actual · Stellar Testnet

Con Node.js 22.18 o superior y pnpm, abre dos terminales desde la raíz:

1. En `backend/`, ejecuta `npm ci` y después `npm start`.
2. En `frontend/`, ejecuta `pnpm install` y después `pnpm dev`.

Abre [la presentación](http://localhost:5173/PPT) (flechas para navegar, **Ctrl + .** para las notas) o [el marketplace](http://localhost:5173/bodega/ofertas).
Usa `localhost` para las llaves de acceso.

La demo usa USDZ en Stellar Testnet y saldos ilustrativos. El servidor gestiona las reservas y los cierres. Consulta [el flujo actual y las pruebas](backend/README.md).
La documentación que sigue describe el prototipo original con Soroban y USDC.

## Prototipo original

**Compras agrupadas para bodegueros peruanos, sobre Stellar/Soroban.**

Una bodega sola compra al precio más caro. OFELTA junta los pedidos de varias
bodegas para comprar al por mayor: el precio por caja **baja por tramos** conforme
entran más bodegas (S/52 → S/46 → S/41), y si no se alcanza el umbral mínimo,
**todo se devuelve automáticamente** — nadie persigue al organizador.

El problema es de la vida real: en una familia bodeguera (y en la calle, vendiendo
ambulante), comprar de a pocos al por menor es el gasto estructural más grande.
La interfaz está diseñada para ese usuario: soles en pantalla, un botón gigante
por pantalla, confirmación con huella o patrón del celular, cero jerga cripto.

Sistema de diseño completo en [`docs/diseno-ofelta.md`](docs/diseno-ofelta.md)
(marca «OFERTA + Δ de baja», paleta con contrastes verificados, tipografías
Fraunces/Nunito/IBM Plex Mono, heurísticas de Nielsen mapeadas, arquitectura de
información landing + app bodeguero + panel).

## Cómo funciona el mecanismo

1. La asociación/distribuidora crea un pedido: producto, fecha de cierre y
   **tres tramos de precio** (ej. desde 2 bodegas S/52, desde 4 S/47, desde 6 S/42 por caja).
2. Cada bodega guarda su plaza depositando al **precio del primer tramo** (el peor caso).
3. Al cierre (o al cancelar el organizador):
   - **Si se juntó el pedido:** se paga a la distribuidora al precio del tramo
     alcanzado y a cada bodega se le devuelve automáticamente la diferencia.
   - **Si no se juntó:** se devuelve el 100 % a todas.
4. Todo queda registrado on-chain: depósitos, tramos y liquidaciones son
   verificables por cualquiera, sin un operador central de confianza.

## Contrato (Soroban, Rust)

`contracts/ofelta-pooled/` — 5 tests (`cargo test`, todos pasando).

- `create_order`, `commit`, `close_order`, `cancel_order`, `get_order`,
  `get_commitment`, `current_price`.
- Custodia el token (USDC SAC en la demo) por participante y liquida/refunda
  atómicamente al cierre.

**Desplegado en Stellar testnet** por la identidad del equipo `zkoster-admin`
(`GATDWJ4KQSPP2SRREX6ZEXDW5ATVNEEEUZN6AX2LIWMEFZQXJF6BURTP`; su clave privada
no está en este repo — vive en la wallet/CLI del dueño y solo firma
operaciones del organizador):

- Contrato: [`CA5FGHHQGDY6JAUVPKTQ3ETONAJU6YWMNQ7JF74GHDGFMXSKWUECIDDG`](https://stellar.expert/explorer/testnet/contract/CA5FGHHQGDY6JAUVPKTQ3ETONAJU6YWMNQ7JF74GHDGFMXSKWUECIDDG)
  ([deploy](https://stellar.expert/explorer/testnet/tx/ad20d0b67613cc0e78da5cef8c7987d8583b2b2a16bf9f7c264a632adf7496b6))
- Orden demo #1 «Aceite 1L caja x12» abierta con commit de prueba real del
  organizador (verificado leyendo `get_order` desde la app).

## Herramientas del ecosistema usadas (sin forzar)

| Herramienta | Rol real en OFELTA |
|---|---|
| **Passkey Kit** (stellar/passkey-kit) | La cuenta del bodeguero es una smart wallet Soroban firmada con su passkey WebAuthn (huella/patrón del celular). Sin extensión, sin seed phrase. Envío fee-sponsoreado vía el relayer proxy público de SDF. Esta es la pieza que elimina la fricción de onboarding tipo wallet clásica. |
| **Reflector** | Lectura del feed público SEP-40 (`lastprice`) para mostrar los montos en soles (PEN/USD). Si el feed no responde en el entorno, la UI cae a una tasa demo **etiquetada como tal** en el panel técnico. |
| **USDC (SAC) en Stellar testnet** | Token de los depósitos y liquidaciones del contrato. |
| **Stellar RPC / Horizon / Friendbot / DEX testnet** | Lecturas del contrato, fondeo de la cuenta demo (XLM → USDC vía path payment) y demo en PC sin biometría. |

No se usan (a propósito): Trustless Work (nuestro contrato ya custodia con
umbral/reembolso; sumarlo sería redundante), ZK (sin caso de uso real aquí),
Cosmos Pay/Wallet y el track Fystack/Gaian — están pendientes de confirmación
de los organizadores en el Q&A del hackathon, así que no son cimientos del plan.

## Correr la demo

```bash
cd frontend
pnpm install
pnpm dev        # http://127.0.0.1:5173
```

Flujo de demo en PC (sin huella física):

1. `Entrar a mi pedido` → **Modo demo para PC**: crea una cuenta de prueba
   testnet en el navegador (Friendbot XLM + trustline USDC + swap en el DEX),
   guarda la clave solo en `localStorage`. Nunca usar con fondos reales.
2. Elige cajas → **Guardar mi plaza** → **Sí, guardar mi plaza**: commit real
   contra el contrato desplegado (se puede verificar en el explorador).
3. El panel técnico (abajo) muestra contrato, origen de la lectura
   (on-chain vs. datos demo) y el hash de la transacción.

Con huella real: **Crear mi cuenta con huella** usa Passkey Kit contra
testnet (en Windows, Windows Hello; en Android, huella/patrón del sistema;
también sirve el flujo cruzado por QR con el teléfono). Esta ruta está
implementada contra el SDK y el relayer público, pero su prueba
biométrica end-to-end requiere la aprobación física del usuario en su
dispositivo — no se pudo automatizar en esta sesión.

## Compilar y desplegar el contrato

```bash
cd contracts/ofelta-pooled
cargo test
stellar contract build
stellar contract deploy --wasm target/wasm32v1-none/release/ofelta_pooled.wasm \
  --source-account zkoster-admin --network testnet --alias ofelta-pooled
```

> Nota de dependencias: el `Cargo.lock` fija `ed25519-dalek` a 2.2.0
> (`cargo update -p ed25519-dalek@3.0.0 --precise 2.2.0`) porque
> soroban-env-host 26.1.3 no compila contra ed25519-dalek 3.x.

## Estado y limitaciones honestas

- **Testnet demo.** Contrato sin auditar, montos de prueba. No es producción.
- **Reflector:** lectura implementada con fallback demo etiquetado; el feed
  PEN no respondió desde el entorno de desarrollo (queda verificar asset/ruta
  testnet del oráculo antes de la entrega final).
- **Fondeo PEN→USDC en producción:** falta un socio de rampa local/anchor para
  que el bodeguero fondee su plaza sin tocar cripto (en la demo lo resuelve el
  swap testnet). Es el spike #1 de producto, no un detalle escondido.
- **Checklist de elegibilidad del hackathon (pendiente del usuario):**
  conectar GitHub en el perfil de Stellar Passport (requisito eliminatorio),
  registrarse en el hackathon, y linkear este repo público en Passport antes
  del 20-dic 21:59.
