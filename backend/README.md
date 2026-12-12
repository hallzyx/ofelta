# OFELTA · Tienda de hackathon

Usa Node 22.18 o superior. Desde `backend/`, ejecuta `npm ci` y `npm start`. En otra terminal, desde `frontend/`, ejecuta `pnpm install` y `pnpm dev`. Abre http://localhost:5173. Vite sirve `/api` mediante el servidor local en 127.0.0.1:8787.

## Dos recorridos

1. Ver las ofertas → aceite → Unirme a esta oferta → entrar → elegir cantidad → revisar y confirmar. La reserva aparece en Mis pedidos. Al completar el grupo se abre otra ronda de aceite con un ID distinto.
2. En Ofertas, elige Crear colecta y selecciona un producto. Revisa el pago y confirma. La nueva ronda dura 72 horas y aparece también en Mis colectas. El catálogo público conserva su oferta independiente.

Cada cuenta tiene S/3000 de crédito ilustrativo. El historial usa una credencial local del navegador por identidad. Para conservar el acceso, vuelve con el mismo perfil y origen. No borres `data.sqlite`: contiene historial y secretos de prueba.

## Qué registra el pago

- La autorización de compra se firma en el navegador con una llave de acceso o con el par de claves de la opción sin huella. Reintentar el mismo identificador no crea otro pedido.
- El backend custodia los fondos de prueba. Emite a la cuenta de reserva el equivalente a la compra en USDZ de Stellar Testnet (3,50 soles por USDZ). La interfaz solo muestra una reserva confirmada después del éxito en la red. No se debita una billetera real ni interviene el contrato USDC antiguo.
- La sala aparece a los tres segundos; las plazas ilustrativas empiezan a sumarse a los seis. No son pagos. Se conservan las rondas terminadas y se repone el catálogo cuando una se llena o vence.
- Al vencimiento, el servidor envía lo reservado al distribuidor de prueba o lo devuelve al emisor y libera el crédito. Si el servidor está apagado, procesa el cierre al volver. La red y el servidor deben estar disponibles.
- El servicio exige `--hackathon` (incluido en `npm start`) y rechaza `NODE_ENV=production` o `SIMULATION_ENABLED=0`. Es exclusivo para uso local.

## Verificación

`npm run typecheck` y `npm run lint`. `npm run test:testnet` utiliza el puerto 18787, una base temporal independiente y Stellar Testnet. Prueba rotación, firma, duplicados, aislamiento de historial, reinicio, devolución y liquidación.