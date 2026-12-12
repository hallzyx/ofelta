import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// El relayer público de Passkey Kit no envía cabeceras CORS, así que el
// navegador bloquea el envío de la transacción desde localhost/producción.
// Se expone como proxy mismo-origen "/relayer" (dev y preview); en
// producción el hosting debe publicar la misma ruta como reverse-proxy
// hacia ese worker, o el envío fee-sponsored seguirá bloqueado por CORS.
const relayerProxy = {
  "/api": { target: "http://127.0.0.1:8787", changeOrigin: true },
  "/relayer": {
    target: "https://passkey-kit-relayer-proxy.sdf-ecosystem.workers.dev",
    changeOrigin: true,
    secure: true,
    rewrite: (path: string) => path.replace(/^\/relayer/, "") || "/",
  },
};

export default defineConfig({
  plugins: [react()],
  resolve: {
    // Generated Soroban bindings import the Node `buffer` builtin; point Vite
    // at the npm polyfill in dev (production bundling resolves it directly).
    alias: { buffer: "buffer/" },
  },
  server: { host: "127.0.0.1", port: 5173, proxy: relayerProxy },
  preview: { proxy: relayerProxy },
});
