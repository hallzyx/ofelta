import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { ArrowRight, Wallet, Package } from "lucide-react";
import { equivalent, dateLabel, fetchAccount, photo, type Account } from "../lib/api";
import type { BodegueroContext } from "./BodegueroShell";
import { status } from "./SalaPage";

function useAccount() {
  const { auth } = useOutletContext<BodegueroContext>();
  const [data, setData] = useState<Account>();
  const [error, setError] = useState("");
  useEffect(() => {
    if (!auth) return;
    let live = true,
      timer: number;
    const load = async () => {
      try {
        const a = await fetchAccount(auth);
        if (live) {
          setData(a);
          setError("");
        }
      } catch (e) {
        if (live)
          setError(
            e instanceof Error ? e.message : "No se pudo leer el saldo.",
          );
      }
      if (live) timer = window.setTimeout(load, 2500);
    };
    load();
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [auth]);
  return { data, error };
}
export function Balance() {
  const { data, error } = useAccount();
  if (!data || error)
    return <p role="status">{error || "Consultando saldo…"}</p>;
  return (
    <section className="balance">
      <div>
        <Wallet size={21} /> Saldo disponible
      </div>
      <b>S/{data.available}</b>
      <div className="balance-usdz">
        <strong>{equivalent(data.available, data.penPerUsdz)}</strong>
        <span>1 USDZ = S/{data.penPerUsdz.toFixed(2)}</span>
      </div>
      <div>
        Reservado S/{data.reserved} · Pagado S/{data.spent}
      </div>
      <Link to="/bodega/mis-pedidos">
        Ver pedidos y reservas <ArrowRight size={17} />
      </Link>
    </section>
  );
}
export default function MisPedidosPage({
  personal = false,
}: {
  personal?: boolean;
}) {
  const { data, error } = useAccount();
  const [filter, setFilter] = useState("Todos");
  const orders =
    data?.orders.filter((o) => !personal || o.offer.kind === "colecta") || [];
  const visible = orders.filter((o) => {
    const label =
      o.state === "refunded"
        ? "Reembolsados"
        : o.state === "settled" || (o.state === "held" && !o.offer.remaining)
          ? "Completos"
          : "En curso";
    return filter === "Todos" || filter === label;
  });
  return (
    <section className="flow history">
      <small>Mi bodega</small>
      <h1>{personal ? "Mis colectas" : "Mis pedidos"}</h1>
      <p>
        {personal
          ? "Aquí están los grupos que abriste desde el catálogo."
          : "Tus compras y reservas, incluidas las colectas que creaste."}
      </p>
      <div className="order-counts">
        <div className="filters">
          {["Todos", "En curso", "Completos", "Reembolsados"].map((f) => (
            <button
              key={f}
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
        <Link
          className="results-link"
          to={personal ? "/bodega/ofertas#crear" : "/bodega/ofertas"}
        >
          {personal ? "Crear otra colecta" : "Ver ofertas"}
          <ArrowRight size={16} />
        </Link>
      </div>
      {error ? (
        <p role="alert">{error}</p>
      ) : !data ? (
        <p role="status">Buscando tus pedidos…</p>
      ) : !visible.length ? (
        <div className="panel processing">
          <Package />
          <h2>
            {orders.length
              ? "Sin resultados en este filtro"
              : personal
                ? "Abre tu primera colecta"
                : "Aún no tienes pedidos"}
          </h2>
          <Link to={personal ? "/bodega/ofertas#crear" : "/bodega/ofertas"}>
            {personal ? "Elegir un producto" : "Ver ofertas"}
          </Link>
        </div>
      ) : (
        visible.map((item) => (
          <Link
            key={item.id}
            className="panel history-item"
            to={"/bodega/sala/" + item.id}
          >
            <img src={photo(item.offer)} alt="" />
            <div>
              <small>
                {item.offer.kind === "colecta" ? "Mi colecta" : "Pedido"} N.º{" "}
                {item.offer.id} · {dateLabel(item.created)}
              </small>
              <h2>{item.offer.product}</h2>
              <span>
                {item.offer.joinedCount}/{item.offer.target} bodegas ·{" "}
                {item.units} × S/{item.offer.price_pen}
              </span>
            </div>
            <div>
              <b>S/{item.total}</b>
              <span>{status(item)}</span>
            </div>
            <ArrowRight />
          </Link>
        ))
      )}
    </section>
  );
}
