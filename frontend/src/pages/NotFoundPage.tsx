import { t } from "../lib/i18n";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Package } from "lucide-react";

export default function NotFoundPage() {
  useEffect(() => { document.title = t("Página no encontrada · OFELTA"); }, []);
  return (
    <main className="bg-404" aria-labelledby="nf-title">
      <p className="bg-404-num" aria-hidden="true">404</p>
      <h1 className="bg-404-title" id="nf-title">{t("Esta calle no existe en el mercado.")}</h1>
      <p className="bg-sub">
        {t("La dirección que buscas no está en OFELTA. Vuelve al inicio o entra directo a tu pedido.")}
      </p>
      <div className="bg-404-ctas">
        <Link className="bg-btn-primary" to="/">
          {t("Ir al inicio")}
          <ArrowRight size={20} strokeWidth={2.6} aria-hidden="true" />
        </Link>
        <Link className="bg-btn-ghost" to="/bodega/ofertas">
          <Package size={20} strokeWidth={2.1} aria-hidden="true" />
          {t("Ver ofertas")}
        </Link>
      </div>
    </main>
  );
}
