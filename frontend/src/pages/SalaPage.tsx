import { t, localized } from "../lib/i18n";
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
  if (o.state === "pending") return t("Confirmando pago");
  if (o.state === "failed") return t("Sin confirmar");
  if (o.state === "refunded") return t("Reembolsado");
  if (o.state === "settled") return t("Liquidado");
  if (!o.offer.remaining) return t("Grupo completo");
  return o.offer.deadline_ts <= Date.now()
    ? t("Procesando devolución")
    : t("En grupo");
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
        if (live) setIssue(e instanceof Error ? e.message : t("Reintentando…"));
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
        {issue} <Link to="/bodega/mis-pedidos">{t("Mis pedidos")}</Link>
      </div>
    );
  if (!order) return <p role="status">{t("Buscando tu pedido…")}</p>;
  if (order.state === "failed")
    return (
      <div className="panel flow">
        <h2>{t("La reserva no se completó")}</h2>
        <p>{t("Tu saldo vuelve a estar disponible.")}</p>
        <Link to="/bodega/ofertas">{t("Volver a ofertas")}</Link>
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
        <ArrowLeft /> {o.kind === "colecta" ? t("Mis colectas") : t("Mis pedidos")}
      </Link>
      <div className="flow-grid">
        <div className="panel gathering">
          <small>
            {o.kind === "colecta" ? t("Tu colecta") : t("Tu grupo")} {t("· N.º")} {o.id}
          </small>
          <h1>
            {refunded
              ? t("Tu dinero volvió")
              : done
                ? t("¡Se juntó el pedido!")
                : o.deadline_ts <= Date.now()
                  ? t("El grupo cerró")
                  : t("Ya estás en el grupo")}
          </h1>
          <p>
            {refunded
              ? t("Recuperaste S/{0}.", order.total)
              : done
                ? t("Conseguimos el precio de grupo. Ahorras S/{0}.", order.units * (o.was_pen - o.price_pen))
                : t("Aquí verás cómo se suman las demás bodegas.")}
          </p>
          <div className="line">
            <b>
              {o.joinedCount} {t("de")} {o.target} {t("bodegas")}
            </b>
            {done ? <Check /> : t("Faltan {0}", o.remaining)}
          </div>
          <progress
            value={o.joinedCount}
            max={o.target}
            aria-label={t("Bodegas reunidas")}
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
                    ? t("Tú")
                    : person?.name.replace(/^Bodega /, "").slice(0, 2) || "+"}
                </span>
              );
            })}
          </div>
          <div className="notice" role="status">
            {last?.kind === "trickle"
              ? t("{0} se sumó al grupo{1}", last.name, done ? t(". ¡Grupo completo!") : ".")
              : t("Tu reserva está confirmada.")}
          </div>
          <p className="note">
            {t("Las llegadas automáticas son simuladas. No representan pagos de otras bodegas.")}
          </p>
          <Link className="pay" to="/bodega/ofertas">
            {t("Seguir viendo ofertas")}
          </Link>
        </div>
        <aside className="panel">
          <img className="ticket-image" src={photo(o)} alt="" />
          <h2>{localized(o.product)}</h2>
          <p>{o.distributor}</p>
          <div className="line">
            {t("Cantidad")} <strong>{order.units}</strong>
          </div>
          <div className="line">
            {refunded ? t("Devuelto") : settled ? t("Pagado") : t("Reservado")}{" "}
            <strong>S/{order.total}</strong>
          </div>
          <div className="currency-detail">
            {order.amountUsdz} USDZ · 1 USDZ = S/{order.penPerUsdz.toFixed(2)}
          </div>
          <ol className="journey" aria-label={t("Estado del pedido")}>
            <li className="complete">
              <b>{t("Reserva confirmada")}</b>
              <span>
                {dateLabel(paid)} · S/{order.total}
              </span>
            </li>
            <li className={done || refunded ? "complete" : "current"}>
              <b>
                {refunded
                  ? t("No se alcanzó el mínimo")
                  : done
                    ? t("Grupo completo")
                    : t("Reuniendo bodegas")}
              </b>
              <span>
                {o.joinedCount} {t("de")} {o.target} {t("en la sala")}
              </span>
            </li>
            <li
              className={
                refunded || settled ? "complete" : done ? "current" : ""
              }
            >
              <b>
                {refunded
                  ? t("Saldo devuelto")
                  : settled
                    ? t("Pago enviado")
                    : t("Cierre del pedido")}
              </b>
              <span>{dateLabel(o.deadline_ts)} {t("· hora de Perú")}</span>
            </li>
          </ol>{" "}
          <div className="protection">
            <ShieldCheck />
            {refunded
              ? t("Reembolso completo.")
              : settled
                ? t("Pedido liquidado.")
                : done
                  ? t("Al cierre se pagará el pedido sin cargos adicionales.")
                  : t("Si el grupo no llega a la meta, recuperas toda la reserva al cierre.")}
          </div>
          {order.payout && order.feeBps > 0 && (
            <details className="payout-detail">
              <summary>{t("Cómo se repartió el pago")}</summary>
              <p>{t("Distribuidora:")} {order.payout.vendor} USDZ</p>
              <p>Ofelta ({order.feeBps / 100} %): {order.payout.fee} USDZ</p>
              <p>{t("La comisión ya está incluida en tu pago.")}</p>
            </details>
          )}
          <Proof hash={order.hash} label={t("Ver reserva en Stellar Testnet")} />
          <Proof hash={order.closing} label={t("Ver cierre")} />
        </aside>
      </div>
    </section>
  );
}
