import { t, localized } from "../lib/i18n";
import { useEffect, useState } from "react";
import {
  Link,
  useNavigate,
  useOutletContext,
  useParams,
  useSearchParams,
} from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  UsersRound,
  CalendarDays,
} from "lucide-react";
import {
  equivalent,
  fetchAccount,
  fetchOffer,
  photo,
  dateLabel,
  type Account,
  type Offer,
} from "../lib/api";
import type { BodegueroContext } from "./BodegueroShell";
import ConfirmarPage from "./ConfirmarPage";

export default function PedidoPage() {
  const { auth, bodega } = useOutletContext<BodegueroContext>();
  const { id } = useParams();
  const [params] = useSearchParams();
  const create = params.get("crear") === "1";
  const [data, setData] = useState<{ offer: Offer; account: Account }>();
  const [error, setError] = useState("");
  const [units, setUnits] = useState(1);
  const [review, setReview] = useState(false);
  const [sending, setSending] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    if (!auth) return;
    let live = true;
    Promise.all([fetchOffer(Number(id)), fetchAccount(auth)])
      .then(([offer, account]) => {
        if (live) setData({ offer, account });
      })
      .catch((e) => {
        if (live) setError(e.message);
      });
    return () => {
      live = false;
    };
  }, [auth, id]);
  if (!data || !auth)
    return (
      <div className="flow panel" role="status">
        {error || t("Buscando tu oferta y tu saldo…")}
        {error && <Link to="/bodega/ofertas"> {t("Volver a ofertas")}</Link>}
      </div>
    );
  const { offer: o, account } = data;
  const existing =
    !create && account.orders.find((order) => order.offer.id === o.id);
  const total = units * o.price_pen;
  const unavailable = !create && (!o.remaining || o.deadline_ts <= Date.now());
  const pack = o.unit_label.includes("pack") ? "pack" : t("caja");
  const quantity = `${units} ${pack}${units === 1 ? "" : "s"}`;
  const change = (value: boolean) => {
    setReview(value);
    window.scrollTo(0, 0);
  };
  return (
    <section className={review ? "flow review-order" : "flow"}>
      <button
        className="flow-back"
        disabled={sending}
        onClick={() => (review ? change(false) : navigate("/bodega/ofertas"))}
      >
        <ArrowLeft />
        {review ? t("Cambiar cantidad") : t("Volver a ofertas")}
      </button>
      <div className="flow-grid">
        <div className="panel product">
          <img src={photo(o)} alt="" />
          <div>
            <small>{o.distributor}</small>
            <h1>{localized(o.product)}</h1>
            <div className="unit-price">
              S/{o.price_pen} <span>{localized(o.unit_label)}</span> <s>S/{o.was_pen}</s>
            </div>
            <div className="fact">
              <UsersRound />
              {create
                ? t("Tu bodega abre el grupo de {0}.", o.target)
                : t("{0} de {1} bodegas · faltan {2}", o.joinedCount, o.target, o.remaining)}
            </div>
            <div className="fact">
              <CalendarDays />
              {create
                ? t("Cierra 3 días después de crearlo.")
                : t("Cierre: {0}", dateLabel(o.deadline_ts))}
            </div>
          </div>
        </div>
        {existing ? (
          <aside className="panel">
            <h2>{t("Ya estás en este pedido")}</h2>
            <Link className="pay" to={"/bodega/sala/" + existing.id}>
              {t("Ver mi pedido")}
            </Link>
          </aside>
        ) : unavailable ? (
          <aside className="panel">
            <h2>{t("Esta ronda cerró")}</h2>
            <Link className="pay" to="/bodega/ofertas">
              {t("Ver nuevas ofertas")}
            </Link>
          </aside>
        ) : review ? (
          <ConfirmarPage
            onSending={setSending}
            auth={auth}
            name={bodega}
            offer={o}
            personal={create}
            units={units}
            quantity={quantity}
            balance={account.available}
            rate={account.penPerUsdz}
          />
        ) : (
          <aside className="panel">
            <small>
              {t("Paso 1 de 2 ·")} {create ? t("Nueva colecta") : t("Tu pedido")}
            </small>
            <h2>{t("¿Cuánto necesitas?")}</h2>
            <p>
              {t("Elige la cantidad para tu bodega. Ocupas un solo lugar en el grupo.")}
            </p>
            <div className="quantity">
              <button
                aria-label={t("Quitar una unidad")}
                disabled={units === 1}
                onClick={() => setUnits(units - 1)}
              >
                <Minus />
              </button>
              <strong aria-live="polite">{quantity}</strong>
              <button
                aria-label={t("Agregar una unidad")}
                disabled={units === 24}
                onClick={() => setUnits(units + 1)}
              >
                <Plus />
              </button>
            </div>
            <div className="line">
              {t("Precio individual")} <s>S/{units * o.was_pen}</s>
            </div>
            <div className="line saving">
              {t("Ahorras en grupo")} <strong>S/{units * o.was_pen - total}</strong>
            </div>
            <div className="line sum">
              {t("Total a reservar")} <b>S/{total}</b>
            </div>
            <button
              className="pay"
              disabled={total > account.available}
              onClick={() => change(true)}
            >
              {t("Revisar pago")} <ArrowRight />
            </button>
            <p className="note">
              {total > account.available
                ? t("Saldo insuficiente. Reduce la cantidad.")
                : t("Saldo disponible: S/{0} ({1}). Aún no se ha reservado nada.", account.available, equivalent(account.available, account.penPerUsdz))}
            </p>
          </aside>
        )}
      </div>
    </section>
  );
}
