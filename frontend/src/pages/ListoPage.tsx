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
      <small>{order.offer.product}</small>
      <h1>{done ? "¡Reserva confirmada!" : "Confirmando tu reserva"}</h1>
      <p>
        {done
          ? `S/${order.total} reservados. Enseguida verás a las demás bodegas.`
          : `Estamos verificando los S/${order.total}. No necesitas volver a pagar. Si tarda, puedes salir y consultar tu pedido.`}
      </p>
      <div
        aria-hidden="true"
        className={"processing-bar " + (done ? "finished" : "running")}
      />
      {!done && (
        <Link to="/bodega/mis-pedidos">
          Puedes seguir el avance en Mis pedidos
        </Link>
      )}
    </section>
  );
}
