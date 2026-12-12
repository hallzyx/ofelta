import { language, t } from "./lib/i18n";
import React from "react";
import ReactDOM from "react-dom/client";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/dm-sans";
import App from "./App";
import "./styles/tokens-brand.css";
import "./styles/motion.css";
import "./styles/app.css";
import "./styles/brand.css";

document.documentElement.lang = language;
document.title = t("OFELTA — Juntos compramos más barato");
document.querySelector('meta[name="description"]')?.setAttribute("content", t("Compra en grupo con otras bodegas del Perú y ahorra desde una caja."));

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
