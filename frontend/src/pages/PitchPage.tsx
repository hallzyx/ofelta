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
import Brand from "../Brand";
import "../styles/pitch.css";

const slides = [
  {
    label: "La bodega de Rosa",
    seconds: 8,
    notes:
      "Imaginen a Rosa. Tiene una bodega de barrio y le queda una sola botella de aceite. Hoy necesita reponer una caja.",
  },
  {
    label: "El problema",
    seconds: 10,
    notes:
      "Si compra sola, la caja le cuesta cincuenta y dos soles. Para conseguir un descuento tendría que comprar más y quedarse sin efectivo para otros productos.",
  },
  {
    label: "Bodegas en el Perú",
    seconds: 10,
    notes:
      "Y Rosa no está sola. Según PRODUCE, en el Perú hay más de cuatrocientas mil bodegas formales. ¿Qué pasaría si juntaran sus pedidos?",
  },
  {
    label: "La compra en grupo",
    seconds: 11,
    notes:
      "Con Ofelta, Rosa se une a otras cuatro bodegas. Cada una pide una caja y paga cuarenta y un soles. Rosa ahorra once sin comprar de más.",
  },
  {
    label: "Ofelta en acción",
    seconds: 9,
    notes:
      "Rosa reserva su parte. Si el grupo no se completa al cierre, recupera todo su dinero. Veamos cómo lo hace desde su celular.",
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
              A Rosa le queda <em>una botella</em> de aceite
            </h1>
            <p>Hoy necesita reponer una caja.</p>
          </div>
          <img src="/bodega-rosa.svg" alt="Rosa en el mostrador de su bodega" />
        </>
      );
    case 1:
      return (
        <>
          <div>
            <h1>
              El descuento exige <em>comprar más</em>
            </h1>
            <p>Si llena el almacén de aceite, ¿con qué repone el arroz?</p>
          </div>
          <div className="pitch-oil">
            <img src="/promo-0.svg" alt="Aceite de girasol" />
            <strong>
              S/52 <span>por caja, sola</span>
            </strong>
          </div>
        </>
      );
    case 2:
      return (
        <div className="pitch-stat">
          <h1>Rosa no está sola</h1>
          <strong>403 412</strong>
          <p>bodegas formales en el Perú en 2025</p>
          <a
            target="_blank"
            rel="noreferrer"
            href="https://www.producempresarial.pe/wp-content/uploads/2026/09/PPT_-Bodegueros_2025_04.08.2026_rev.pdf"
          >
            Fuente: PRODUCE · Bodegueros 2025 · Agosto de 2026 ↗
          </a>
        </div>
      );
    case 3:
      return (
        <>
          <div>
            <h1>
              Cinco bodegas, <em>un solo pedido</em>
            </h1>
            <p>Con Ofelta, cada bodega compra solo la caja que necesita.</p>
            <div className="pitch-stores" aria-hidden="true">
              {Array.from({ length: 5 }, (_, i) => (
                <Store key={i} />
              ))}
            </div>
          </div>
          <div className="pitch-ticket">
            <b>La compra de Rosa</b>
            <span>Aceite de girasol · 12 botellas</span>
            <div>
              Compra sola <s>S/52</s>
            </div>
            <div>
              En grupo <b>S/41</b>
            </div>
            <div>
              Ahorra <b>S/11</b>
            </div>
          </div>
        </>
      );
    default:
      return (
        <>
          <div>
            <h1>
              ¿Y si el grupo <em>no se completa?</em>
            </h1>
            <p>Al cierre, Rosa recupera el total de su reserva.</p>
            <Link to="/bodega/ofertas" className="pitch-demo">
              Ver la demo <ArrowRight />
            </Link>
          </div>
          <img src="/bolsa.svg" alt="Bolsa de compras de Ofelta" />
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
    win.document.title = "Ofelta · Guion del orador";
    win.document.documentElement.lang = "es";
    win.document.body.style.cssText =
      "background:#142350;color:white;font:22px/1.45 system-ui;padding:20px";
    win.addEventListener("pagehide", () => setPopup(null), { once: true });
    setPopup(win);
    setNotes(false);
  }
  useEffect(() => {
    const before = document.title;
    document.title = "Ofelta · Presentación";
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
        <Brand />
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
            <button onClick={detach} title="Leer en otra ventana">
              <PanelsTopLeft />
              Separar notas
            </button>
            <button aria-label="Cerrar notas" onClick={() => setNotes(false)}>
              <X />
            </button>
          </div>
        </aside>
      )}
      {popup && createPortal(script, popup.document.body)}
      <footer>
        <button
          title="Notas del orador (Ctrl + .)"
          aria-label="Notas del orador"
          aria-keyshortcuts="Control+."
          aria-pressed={notes || !!popup}
          onClick={() => (popup ? popup.close() : setNotes(!notes))}
        >
          <NotebookText />
          <span>Notas · Ctrl + .</span>
        </button>
        <nav aria-label="Diapositivas">
          <button
            disabled={!index}
            aria-label="Anterior"
            onClick={() => setIndex(index - 1)}
          >
            <ArrowLeft />
          </button>
          <b>
            0{index + 1} / 0{slides.length}
          </b>
          <button
            disabled={index === last}
            aria-label="Siguiente"
            onClick={() => setIndex(index + 1)}
          >
            <ArrowRight />
          </button>
        </nav>
        {document.fullscreenEnabled && (
          <button
            aria-label={
              projector ? "Salir de pantalla completa" : "Pantalla completa"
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
