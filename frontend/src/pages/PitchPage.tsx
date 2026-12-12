import { t, language, artwork } from "../lib/i18n";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Maximize,
  Minimize,
  NotebookText,
  PanelsTopLeft,
  Store,
  X,
} from "lucide-react";
import { StellarBrand } from "../Brand";
import "../styles/pitch.css";

const slides = [
  {
    label: t("La bodega de Rosa"),
    seconds: 8,
    notes:
      t("Imaginen a Rosa. Tiene una bodega de barrio y le queda una sola botella de aceite. Hoy necesita reponer una caja."),
  },
  {
    label: t("El problema"),
    seconds: 10,
    notes:
      t("Si compra sola, la caja le cuesta cincuenta y dos soles. Para conseguir un descuento tendría que comprar más y quedarse sin efectivo para otros productos."),
  },
  {
    label: t("Bodegas en el Perú"),
    seconds: 10,
    notes:
      t("Y Rosa no está sola. Según PRODUCE, en el Perú hay más de cuatrocientas mil bodegas formales. ¿Qué pasaría si juntaran sus pedidos?"),
  },
  {
    label: t("La compra en grupo"),
    seconds: 11,
    notes:
      t("Con Ofelta, Rosa se une a otras cuatro bodegas. Cada una pide una caja y paga cuarenta y un soles. Rosa ahorra once sin comprar de más."),
  },
  {
    label: t("Ofelta en acción"),
    seconds: 9,
    notes:
      t("Rosa reserva su parte. Si el grupo no se completa al cierre, recupera todo su dinero. Veamos cómo lo hace desde su celular."),
  },
];
const last = slides.length - 1;

function Slide({ index }: { index: number }) {
  switch (index) {
    case 0:
      return (
        <>
          <div>
            <h1>
              {t("A Rosa le queda")} <em>{t("una botella")}</em> {t("de aceite")}
            </h1>
            <p>{t("Hoy necesita reponer una caja.")}</p>
          </div>
          <img src={artwork("/bodega-rosa.svg")} alt={t("Rosa en el mostrador de su bodega")} />
        </>
      );
    case 1:
      return (
        <>
          <div>
            <h1>
              {t("El descuento exige")} <em>{t("comprar más")}</em>
            </h1>
            <p>{t("Si llena el almacén de aceite, ¿con qué repone el arroz?")}</p>
          </div>
          <div className="pitch-oil">
            <img src={artwork("/promo-0.svg")} alt={t("Aceite de girasol")} />
            <strong>
              S/52 <span>{t("por caja, sola")}</span>
            </strong>
          </div>
        </>
      );
    case 2:
      return (
        <div className="pitch-stat">
          <h1>{t("Rosa no está sola")}</h1>
          <strong>403 412</strong>
          <p>{t("bodegas formales en el Perú en 2025")}</p>
          <a
            target="_blank"
            rel="noreferrer"
            href="https://www.producempresarial.pe/wp-content/uploads/2026/09/PPT_-Bodegueros_2025_04.08.2026_rev.pdf"
          >
            {t("Fuente: PRODUCE · Bodegueros 2025 · Agosto de 2026 ↗")}
          </a>
        </div>
      );
    case 3:
      return (
        <>
          <div>
            <h1>
              {t("Cinco bodegas,")} <em>{t("un solo pedido")}</em>
            </h1>
            <p>{t("Con Ofelta, cada bodega compra solo la caja que necesita.")}</p>
            <div className="pitch-stores" aria-hidden="true">
              {Array.from({ length: 5 }, (_, i) => (
                <Store key={i} />
              ))}
            </div>
          </div>
          <div className="pitch-ticket">
            <b>{t("La compra de Rosa")}</b>
            <span>{t("Aceite de girasol · 12 botellas")}</span>
            <div>
              {t("Compra sola")} <s>S/52</s>
            </div>
            <div>
              {t("En grupo")} <b>S/41</b>
            </div>
            <div>
              {t("Ahorra")} <b>S/11</b>
            </div>
          </div>
        </>
      );
    default:
      return (
        <>
          <div>
            <h1>
              {t("¿Y si el grupo")} <em>{t("no se completa?")}</em>
            </h1>
            <p>{t("Al cierre, Rosa recupera el total de su reserva.")}</p>
            <Link to="/bodega/ofertas" className="pitch-demo">
              {t("Ver la demo")} <ArrowRight />
            </Link>
          </div>
          <img src={artwork("/bolsa.svg")} alt={t("Bolsa de compras de Ofelta")} />
        </>
      );
  }
}

export default function PitchPage() {
  const [index, setIndex] = useState(0);
  const [notes, setNotes] = useState(false);
  const [projector, setProjector] = useState(false);
  const [popup, setPopup] = useState<Window | null>(null);
  const touch = useRef<number | null>(null);
  const slide = slides[index];

  function detach() {
    const win = window.open("", "_blank", "popup,width=520,height=430");
    if (!win) return;
    win.document.title = t("Ofelta · Guion del orador");
    win.document.documentElement.lang = language;
    win.document.body.style.cssText =
      "background:#142350;color:white;font:22px/1.45 system-ui;padding:20px";
    win.addEventListener("pagehide", () => setPopup(null), { once: true });
    setPopup(win);
    setNotes(false);
  }
  useEffect(() => {
    const before = document.title;
    document.title = t("Ofelta · Presentación");
    const fullscreen = () => setProjector(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", fullscreen);
    return () => {
      document.title = before;
      document.removeEventListener("fullscreenchange", fullscreen);
    };
  }, []);
  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if (e.ctrlKey && (e.key === "." || e.code === "Period")) {
        e.preventDefault();
        if (popup) popup.close();
        else setNotes((n) => !n);
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "Escape") {
        setNotes(false);
        return;
      }
      if (e.key === " " && (e.target as Element)?.closest("button,a")) return;
      if (["ArrowRight", "PageDown", " "].includes(e.key))
        setIndex((i) => Math.min(last, i + 1));
      else if (["ArrowLeft", "PageUp"].includes(e.key))
        setIndex((i) => Math.max(0, i - 1));
      else if (e.key === "Home") setIndex(0);
      else if (e.key === "End") setIndex(last);
      else return;
      e.preventDefault();
    }
    window.addEventListener("keydown", keys);
    popup?.addEventListener("keydown", keys);
    return () => {
      window.removeEventListener("keydown", keys);
      popup?.removeEventListener("keydown", keys);
      popup?.close();
    };
  }, [popup]);

  const script = (
    <div>
      <b>
        {index + 1} / {slides.length} · {slide.label} · {slide.seconds} s
      </b>
      <p>{slide.notes}</p>
    </div>
  );
  return (
    <main className={"pitch pitch-" + index}>
      <header>
        <StellarBrand />
        <span>{slide.label}</span>
      </header>
      <section
        key={index}
        aria-live="polite"
        onTouchStart={(e) => {
          touch.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (touch.current === null) return;
          const dx = e.changedTouches[0].clientX - touch.current;
          if (Math.abs(dx) > 65)
            setIndex((i) => Math.max(0, Math.min(last, i - Math.sign(dx))));
          touch.current = null;
        }}
      >
        <Slide index={index} />
      </section>
      {notes && (
        <aside>
          {script}
          <div>
            <button onClick={detach} title={t("Leer en otra ventana")}>
              <PanelsTopLeft />
              {t("Separar notas")}
            </button>
            <button aria-label={t("Cerrar notas")} onClick={() => setNotes(false)}>
              <X />
            </button>
          </div>
        </aside>
      )}
      {popup && createPortal(script, popup.document.body)}
      <footer>
        <button
          title={t("Notas del orador (Ctrl + .)")}
          aria-label={t("Notas del orador")}
          aria-keyshortcuts="Control+."
          aria-pressed={notes || !!popup}
          onClick={() => (popup ? popup.close() : setNotes(!notes))}
        >
          <NotebookText />
          <span>{t("Notas · Ctrl + .")}</span>
        </button>
        <nav aria-label={t("Diapositivas")}>
          <button
            disabled={!index}
            aria-label={t("Anterior")}
            onClick={() => setIndex(index - 1)}
          >
            <ArrowLeft />
          </button>
          <b>
            0{index + 1} / 0{slides.length}
          </b>
          <button
            disabled={index === last}
            aria-label={t("Siguiente")}
            onClick={() => setIndex(index + 1)}
          >
            <ArrowRight />
          </button>
        </nav>
        {document.fullscreenEnabled && (
          <button
            aria-label={
              projector ? t("Salir de pantalla completa") : t("Pantalla completa")
            }
            onClick={() =>
              projector
                ? document.exitFullscreen()
                : document.documentElement.requestFullscreen()
            }
          >
            {projector ? <Minimize /> : <Maximize />}
          </button>
        )}
      </footer>
    </main>
  );
}
