import { useEffect, useState } from "react";
import {
  Link,
  useLocation,
  useOutletContext,
  useParams,
} from "react-router-dom";
import { ArrowLeft, Check, ShieldCheck } from "lucide-react";
import { dateLabel, fetchOrder, photo, type Order } from "../lib/api";
import type { BodegueroContext } from "./BodegueroShell";
import ListoPage from "./ListoPage";

export function status(o: Order) {
  if (o.state === "pending") return "Confirmando pago";
  if (o.state === "failed") return "Sin confirmar";
  if (o.state === "refunded") return "Reembolsado";
  if (o.state === "settled") return "Liquidado";
  if (!o.offer.remaining) return "Grupo completo";
  return o.offer.deadline_ts <= Date.now()
    ? "Procesando devolución"
    : "En grupo";
}
export function Proof({ hash, label }: { hash: string | null; label: string }) {
  return hash ? (
    <a
      className="proof"
      href={"https://stellar.expert/explorer/testnet/tx/" + hash}
      target="_blank"
      rel="noreferrer"
    >
      {label} ↗
    </a>
  ) : null;
}
export default function SalaPage() {
  const { id } = useParams();
  const { auth, setRoomSection } = useOutletContext<BodegueroContext>();
  const fresh = useLocation().state?.fresh;
  const [order, setOrder] = useState<Order>();
  const [issue, setIssue] = useState("");
  const [receipt, setReceipt] = useState(!!fresh);
  useEffect(() => {
    if (!auth || !id) return;
    let live = true,
      timer: number;
    async function refresh() {
      let delay = 600;
      try {
        const current = await fetchOrder(auth!, id!);
        if (!live) return;
        setOrder(current);
        setIssue("");
        if (current.state !== "pending" && current.state !== "held") return;
        if (current.state === "held" && !current.offer.remaining) delay = 15000;
      } catch (e) {
        delay = 5000;
        if (live) setIssue(e instanceof Error ? e.message : "Reintentando…");
      }
      if (live) timer = window.setTimeout(refresh, delay);
    }
    refresh();
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [auth, id]);
  const kind = order?.offer.kind;
  useEffect(() => {
    if (!kind) return;
    setRoomSection(kind === "colecta" ? "mis-colectas" : "mis-pedidos");
    return () => setRoomSection(null);
  }, [kind, setRoomSection]);

  const paid = order?.paid;
  useEffect(() => {
    if (!paid || !receipt) return;
    const timer = window.setTimeout(
      () => setReceipt(false),
      Math.max(0, paid + 3000 - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [paid, receipt]);
  if (issue)
    return (
      <div className="panel flow" role="alert">
        {issue} <Link to="/bodega/mis-pedidos">Mis pedidos</Link>
      </div>
    );
  if (!order) return <p role="status">Buscando tu pedido…</p>;
  if (order.state === "failed")
    return (
      <div className="panel flow">
        <h2>La reserva no se completó</h2>
        <p>Tu saldo vuelve a estar disponible.</p>
        <Link to="/bodega/ofertas">Volver a ofertas</Link>
      </div>
    );
  if (!paid || receipt) return <ListoPage order={order} />;
  const o = order.offer;
  const done = !o.remaining,
    refunded = order.state === "refunded",
    settled = order.state === "settled";
  const last = order.participants.at(-1);
  return (
    <section className="flow">
      <Link
        className="flow-back"
        to={
          o.kind === "colecta" ? "/bodega/mis-colectas" : "/bodega/mis-pedidos"
        }
      >
        <ArrowLeft /> {o.kind === "colecta" ? "Mis colectas" : "Mis pedidos"}
      </Link>
      <div className="flow-grid">
        <div className="panel gathering">
          <small>
            {o.kind === "colecta" ? "Tu colecta" : "Tu grupo"} · N.º {o.id}
          </small>
          <h1>
            {refunded
              ? "Tu dinero volvió"
              : done
                ? "¡Se juntó el pedido!"
                : o.deadline_ts <= Date.now()
                  ? "El grupo cerró"
                  : "Ya estás en el grupo"}
          </h1>
          <p>
            {refunded
              ? `Recuperaste S/${order.total}.`
              : done
                ? `Conseguimos el precio de grupo. Ahorras S/${order.units * (o.was_pen - o.price_pen)}.`
                : "Aquí verás cómo se suman las demás bodegas."}
          </p>
          <div className="line">
            <b>
              {o.joinedCount} de {o.target} bodegas
            </b>
            {done ? <Check /> : `Faltan ${o.remaining}`}
          </div>
          <progress
            value={o.joinedCount}
            max={o.target}
            aria-label="Bodegas reunidas"
          />
          <div className="shops">
            {Array.from({ length: o.target }, (_, i) => {
              const person = order.participants[i];
              return (
                <span
                  key={person ? i + "-in" : i}
                  title={person?.name}
                  className={person?.mine ? "mine" : person ? "in" : ""}
                >
                  {person?.mine
                    ? "Tú"
                    : person?.name.replace(/^Bodega /, "").slice(0, 2) || "+"}
                </span>
              );
            })}
          </div>
          <div className="notice" role="status">
            {last?.kind === "trickle"
              ? `${last.name} se sumó al grupo${done ? ". ¡Grupo completo!" : "."}`
              : "Tu reserva está confirmada."}
          </div>
          <p className="note">
            Las llegadas automáticas son simuladas. No representan pagos de
            otras bodegas.
          </p>
          <Link className="pay" to="/bodega/ofertas">
            Seguir viendo ofertas
          </Link>
        </div>
        <aside className="panel">
          <img className="ticket-image" src={photo(o)} alt="" />
          <h2>{o.product}</h2>
          <p>{o.distributor}</p>
          <div className="line">
            Cantidad <strong>{order.units}</strong>
          </div>
          <div className="line">
            {refunded ? "Devuelto" : settled ? "Pagado" : "Reservado"}{" "}
            <strong>S/{order.total}</strong>
          </div>
          <div className="currency-detail">
            {order.amountUsdz} USDZ · 1 USDZ = S/{order.penPerUsdz.toFixed(2)}
          </div>
          <ol className="journey" aria-label="Estado del pedido">
            <li className="complete">
              <b>Reserva confirmada</b>
              <span>
                {dateLabel(paid)} · S/{order.total}
              </span>
            </li>
            <li className={done || refunded ? "complete" : "current"}>
              <b>
                {refunded
                  ? "No se alcanzó el mínimo"
                  : done
                    ? "Grupo completo"
                    : "Reuniendo bodegas"}
              </b>
              <span>
                {o.joinedCount} de {o.target} en la sala
              </span>
            </li>
            <li
              className={
                refunded || settled ? "complete" : done ? "current" : ""
              }
            >
              <b>
                {refunded
                  ? "Saldo devuelto"
                  : settled
                    ? "Pago enviado"
                    : "Cierre del pedido"}
              </b>
              <span>{dateLabel(o.deadline_ts)} · hora de Perú</span>
            </li>
          </ol>{" "}
          <div className="protection">
            <ShieldCheck />
            {refunded
              ? "Reembolso completo."
              : settled
                ? "Pedido liquidado."
                : done
                  ? "Al cierre se enviará la reserva a la distribuidora."
                  : "Si el grupo no llega a la meta, recuperas toda la reserva al cierre."}
          </div>
          <Proof hash={order.hash} label="Ver reserva en Stellar Testnet" />
          <Proof hash={order.closing} label="Ver cierre" />
        </aside>
      </div>
    </section>
  );
}
