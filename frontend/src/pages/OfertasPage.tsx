import { t, localized, artwork } from "../lib/i18n";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import {
  ArrowRight,
  ArrowDownUp,
  ChevronLeft,
  ChevronRight,
  Clock3,
  CookingPot,
  Droplets,
  Fish,
  LayoutGrid,
  Plus,
  Search,
  Tag,
} from "lucide-react";
import { deadlineLabel, fetchOffers, type Offer } from "../lib/api";
import type { BodegueroContext } from "./BodegueroShell";
import "../styles/marketplace.css";

const categories = [
  { name: t("Aceites"), key: "aceite", icon: CookingPot },
  { name: t("Bebidas"), key: "agua", icon: Droplets },
  { name: t("Conservas"), key: "conserva", icon: Fish },
];

const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
const productIndex = (o: Offer) =>
  categories.findIndex((c) => normalize(o.product).includes(c.key));
const available = (o: Offer) => o.remaining > 0 && o.deadline_ts > Date.now();

function Highlights({
  items,
  onSelect,
}: {
  items: Offer[];
  onSelect: (offer: Offer) => void;
}) {
  const [slide, setSlide] = useState(0);
  const start = useRef(0);
  if (!items.length) return null;
  const current = slide % items.length;
  const offer = items[current];
  const index = productIndex(offer);
  const move = (step: number) =>
    setSlide((current + step + items.length) % items.length);
  return (
    <section
      className={`promo promo-${index}`}
      aria-label={t("Productos destacados")}
      aria-roledescription="carrusel"
      onTouchStart={(event) => {
        start.current = event.touches[0].clientX;
      }}
      onTouchEnd={(event) => {
        const distance = start.current - event.changedTouches[0].clientX;
        if (Math.abs(distance) > 48) move(Math.sign(distance));
      }}
    >
      <div key={offer.id} className="promo-content" aria-live="polite">
        <div className="promo-copy">
          <span>
            <Tag size={16} /> {t("Precio de grupo")}
          </span>
          <h2>{localized(offer.product).split("·")[0].trim()}</h2>
          <p>
            <strong>S/{offer.price_pen}</strong> {localized(offer.unit_label)}{" "}
            <s>S/{offer.was_pen}</s>
          </p>
          <button onClick={() => onSelect(offer)}>
            {t("Ver producto")} <ArrowRight size={18} />
          </button>
        </div>
        <div className="promo-art">
          <img src={artwork(`/promo-${index}.svg`)} alt="" />
          <span>
            {t("Ahorras")}<b>S/{offer.was_pen - offer.price_pen}</b>
          </span>
        </div>
      </div>
      {items.length > 1 && (
        <div className="promo-controls">
          <button aria-label={t("Anterior")} onClick={() => move(-1)}>
            <ChevronLeft />
          </button>
          {items.map((item, i) => (
            <button
              key={item.id}
              aria-label={t("Mostrar {0}", localized(item.product))}
              aria-pressed={current === i}
              onClick={() => setSlide(i)}
              className="promo-dot"
            />
          ))}
          <button aria-label={t("Siguiente")} onClick={() => move(1)}>
            <ChevronRight />
          </button>
        </div>
      )}
    </section>
  );
}
export default function OfertasPage() {
  const navigate = useNavigate();
  const { auth, restoring } = useOutletContext<BodegueroContext>();
  const [offers, setOffers] = useState<Offer[]>([]);
  useEffect(() => {
    if (location.hash === "#crear" && offers.length)
      document.getElementById("crear")?.scrollIntoView();
  }, [offers.length]);
  const [issue, setIssue] = useState("");
  useEffect(() => {
    let live = true;
    const update = () =>
      fetchOffers()
        .then((rows) => {
          if (live) {
            setOffers(rows);
            setIssue("");
          }
        })
        .catch((e) => {
          if (live) setIssue(e.message);
        });
    update();
    const timer = setInterval(update, 10000);
    return () => {
      live = false;
      clearInterval(timer);
    };
  }, []);
  function openProduct(o: Offer, create = false) {
    const path = "/bodega/ofertas/" + o.id + (create ? "?crear=1" : "");
    navigate(auth ? path : "/bodega/cuenta?volver=" + encodeURIComponent(path));
  }
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(-1);
  const [order, setOrder] = useState("available");
  const [selected, setSelected] = useState<number | null>(null);
  const sorted = [...offers].sort((a, b) => {
    if (order === "saving")
      return b.was_pen - b.price_pen - (a.was_pen - a.price_pen);
    if (order === "price") return a.price_pen - b.price_pen;
    if (order === "deadline") return a.deadline_ts - b.deadline_ts;
    return (
      Number(available(b)) - Number(available(a)) ||
      productIndex(a) - productIndex(b)
    );
  });
  const highlights = categories
    .map((_, i) =>
      offers.find((o) => productIndex(o) === i && o.kind === "marketplace"),
    )
    .filter((o): o is Offer => !!o)
    .sort((a, b) => Number(available(b)) - Number(available(a)));
  const visible = sorted.filter((o) => {
    const index = productIndex(o);
    const text = normalize(
      `${localized(o.product)} ${o.distributor} ${categories[index]?.name ?? ""}`,
    );
    return (
      (category < 0 || category === index) &&
      text.includes(normalize(query.trim()))
    );
  });
  function clearFilters() {
    setCategory(-1);
    setQuery("");
  }
  function showProduct(offer: Offer) {
    setSelected(offer.id);
    requestAnimationFrame(() => {
      const card = document.getElementById(`product-${offer.id}`);
      card?.focus({ preventScroll: true });
      card?.scrollIntoView({ block: "center" });
    });
  }

  return (
    <section className="mp shop" aria-labelledby="ofertas-title">
      <div className="shop-top">
        <h1 id="ofertas-title">{t("Ofertas de hoy")}</h1>
        <label className="shop-search">
          <Search size={20} />
          <input
            type="search"
            aria-label={t("Buscar producto o distribuidora")}
            placeholder={t("Buscar en ofertas")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <a className="shop-create" href="#crear">
          <Plus size={18} />
          {t("Crear colecta")}
        </a>
      </div>
      {!query.trim() && (
        <Highlights
          items={
            category < 0
              ? highlights
              : highlights.filter((o) => productIndex(o) === category)
          }
          onSelect={showProduct}
        />
      )}
      <div className="shop-tools">
        <div role="group" aria-label={t("Categorías")}>
          <button
            aria-pressed={category === -1}
            onClick={() => setCategory(-1)}
          >
            <LayoutGrid />
            {t("Todas")}
          </button>
          {categories.map(({ name, icon: Icon }, i) => (
            <button
              key={name}
              aria-pressed={category === i}
              onClick={() => setCategory(category === i ? -1 : i)}
            >
              <Icon />
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className="shop-heading">
        <h2>
          {category < 0 ? t("Todos los productos") : categories[category].name}{" "}
          <span aria-live="polite">{visible.length}</span>
        </h2>
        <label>
          <ArrowDownUp size={16} />
          <select
            value={order}
            aria-label={t("Ordenar ofertas")}
            onChange={(e) => setOrder(e.target.value)}
          >
            <option value="available">{t("Con cupos primero")}</option>
            <option value="price">{t("Menor precio")}</option>
            <option value="saving">{t("Mayor ahorro")}</option>
            <option value="deadline">{t("Cierre más cercano")}</option>
          </select>
        </label>
      </div>
      {issue && (
        <p className="access-alert" role="alert">
          {issue}
        </p>
      )}
      {!offers.length && !issue && <p role="status">{t("Buscando ofertas…")}</p>}
      {!!offers.length && !visible.length && (
        <div className="shop-empty" role="status">
          <Search />
          <h3>{t("No encontramos productos")}</h3>
          <button onClick={clearFilters}>{t("Ver todas las ofertas")}</button>
        </div>
      )}
      <div className="mp-grid">
        {visible.map((o) => {
          const pct = Math.min(
            100,
            Math.round((o.joinedCount / o.target) * 100),
          );
          const index = productIndex(o);
          const open = available(o);
          const expired = o.deadline_ts <= Date.now();
          return (
            <article
              className={`mp-card${selected === o.id ? " chosen" : ""}`}
              key={o.id}
              id={`product-${o.id}`}
              tabIndex={-1}
              onBlur={() => setSelected(null)}
            >
              <div className="mp-photo">
                <img
                  src={index < 0 ? o.photo_url : `/producto-${index}.webp`}
                  alt=""
                />
                <span className="mp-save">
                  {open
                    ? t("Ahorras S/{0}", o.was_pen - o.price_pen)
                    : expired
                      ? t("Finalizada")
                      : t("Grupo completo")}
                </span>
              </div>
              <div className="mp-body">
                <p className="mp-dist">{o.distributor}</p>
                <h3>{localized(o.product)}</h3>
                <div className="mp-price-row">
                  <span className="mp-price">S/{o.price_pen}</span>
                  <span className="mp-per">{localized(o.unit_label)}</span>
                  <s className="mp-was">S/{o.was_pen}</s>
                </div>
                <div className="mp-slots">
                  <div className="mp-track">
                    <div className="mp-fill" style={{ width: pct + "%" }} />
                  </div>
                  <p>
                    {o.joinedCount} {t("de")} {o.target} {t("bodegas")}{" "}
                    {open && (
                      <span className="mp-warn">
                        {o.remaining === 1
                          ? t("Falta 1")
                          : t("Faltan {0}", o.remaining)}
                      </span>
                    )}
                  </p>
                </div>
                <p className="mp-meta">
                  <Clock3 size={16} />
                  {expired ? t("Oferta cerrada") : deadlineLabel(o.deadline_ts)}
                </p>
                <div className="mp-cta">
                  {open ? (
                    <button
                      className="mp-btn"
                      disabled={restoring}
                      onClick={() => openProduct(o)}
                    >
                      {t("Unirme a esta oferta")}
                      <ArrowRight size={19} />
                    </button>
                  ) : (
                    index >= 0 && (
                      <button
                        className="mp-btn secondary"
                        disabled={restoring}
                        onClick={() => openProduct(o, true)}
                      >
                        <Plus size={18} />
                        {t("Crear otra colecta")}
                      </button>
                    )
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <section className="mp-create" id="crear">
        <h2>{t("Crea tu propia colecta")}</h2>
        <p>{t("Elige un producto y abre un nuevo grupo con tu bodega.")}</p>
        <div className="mp-create-row">
          {offers.map((o) => (
            <button
              key={o.id}
              disabled={restoring}
              className="mp-btn"
              onClick={() => openProduct(o, true)}
            >
              <Plus size={18} />
              {localized(o.product).split("·")[0]}
            </button>
          ))}
        </div>
      </section>
    </section>
  );
}
