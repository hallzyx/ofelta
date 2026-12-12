import { t, localized } from "../lib/i18n";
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
            e instanceof Error ? e.message : t("No se pudo leer el saldo."),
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
    return <p role="status">{error || t("Consultando saldo…")}</p>;
  return (
    <section className="balance">
      <div>
        <Wallet size={21} /> {t("Saldo disponible")}
      </div>
      <b>S/{data.available}</b>
      <div className="balance-usdz">
        <strong>{equivalent(data.available, data.penPerUsdz)}</strong>
        <span>1 USDZ = S/{data.penPerUsdz.toFixed(2)}</span>
      </div>
      <div>
        {t("Reservado S/")}{data.reserved} {t("· Pagado S/")}{data.spent}
      </div>
      <Link to="/bodega/mis-pedidos">
        {t("Ver pedidos y reservas")} <ArrowRight size={17} />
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
  const [filter, setFilter] = useState(t("Todos"));
  const orders =
    data?.orders.filter((o) => !personal || o.offer.kind === "colecta") || [];
  const visible = orders.filter((o) => {
    const label =
      o.state === "refunded"
        ? t("Reembolsados")
        : o.state === "settled" || (o.state === "held" && !o.offer.remaining)
          ? t("Completos")
          : t("En curso");
    return filter === t("Todos") || filter === label;
  });
  return (
    <section className="flow history">
      <small>{t("Mi bodega")}</small>
      <h1>{personal ? t("Mis colectas") : t("Mis pedidos")}</h1>
      <p>
        {personal
          ? t("Aquí están los grupos que abriste desde el catálogo.")
          : t("Tus compras y reservas, incluidas las colectas que creaste.")}
      </p>
      <div className="order-counts">
        <div className="filters">
          {[t("Todos"), t("En curso"), t("Completos"), t("Reembolsados")].map((f) => (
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
          {personal ? t("Crear otra colecta") : t("Ver ofertas")}
          <ArrowRight size={16} />
        </Link>
      </div>
      {error ? (
        <p role="alert">{error}</p>
      ) : !data ? (
        <p role="status">{t("Buscando tus pedidos…")}</p>
      ) : !visible.length ? (
        <div className="panel processing">
          <Package />
          <h2>
            {orders.length
              ? t("Sin resultados en este filtro")
              : personal
                ? t("Abre tu primera colecta")
                : t("Aún no tienes pedidos")}
          </h2>
          <Link to={personal ? "/bodega/ofertas#crear" : "/bodega/ofertas"}>
            {personal ? t("Elegir un producto") : t("Ver ofertas")}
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
                {item.offer.kind === "colecta" ? t("Mi colecta") : t("Pedido")} {t("N.º")}{" "}
                {item.offer.id} · {dateLabel(item.created)}
              </small>
              <h2>{localized(item.offer.product)}</h2>
              <span>
                {item.offer.joinedCount}/{item.offer.target} {t("bodegas ·")}{" "}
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
