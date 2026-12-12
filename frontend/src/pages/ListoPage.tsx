import { t, localized } from "../lib/i18n";
import { Check, LoaderCircle } from "lucide-react";
import { Link } from "react-router-dom";
import type { Order } from "../lib/api";
export default function ListoPage({ order }: { order: Order }) {
  const done = !!order.paid;
  return (
    <section className="flow panel processing" role="status">
      <div className="round">
        {done ? <Check /> : <LoaderCircle className="spin" />}
      </div>
      <small>{localized(order.offer.product)}</small>
      <h1>{done ? t("¡Reserva confirmada!") : t("Confirmando tu reserva")}</h1>
      <p>
        {done
          ? t("S/{0} reservados. Enseguida verás a las demás bodegas.", order.total)
          : t("Estamos verificando los S/{0}. No necesitas volver a pagar. Si tarda, puedes salir y consultar tu pedido.", order.total)}
      </p>
      <div
        aria-hidden="true"
        className={"processing-bar " + (done ? "finished" : "running")}
      />
      {!done && (
        <Link to="/bodega/mis-pedidos">
          {t("Puedes seguir el avance en Mis pedidos")}
        </Link>
      )}
    </section>
  );
}
