import { Balance } from "./MisPedidosPage";
import { useEffect, useRef, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  FingerprintPattern,
  LoaderCircle,
  MonitorSmartphone,
  Smartphone,
} from "lucide-react";
import {
  isIpHostname,
  localhostUrlForCurrentPath,
  type BodegueroContext,
} from "./BodegueroShell";
import "../styles/access.css";

const messages = {
  creating: [
    "Guarda tu llave",
    "Acepta «Crear» o «Guardar» en la ventana de tu dispositivo. Después vuelve aquí para el paso 2.",
  ],
  confirming: [
    "Confirma que eres tú",
    "Elige la llave de Ofelta que acabas de guardar y desbloquea tu dispositivo otra vez.",
  ],
  activating: [
    "Estamos activando tu cuenta",
    "Ya completaste las dos confirmaciones. Mantén esta página abierta. Te llevaremos a las ofertas en cuanto esté lista.",
  ],
  recovering: [
    "Revisando tu cuenta",
    "Si ya está activa, te pediremos tu llave una vez para entrar.",
  ],
  login: [
    "Confirma que eres tú",
    "Usa la llave de Ofelta y desbloquea tu dispositivo una sola vez.",
  ],
  checking: [
    "Verificando tu acceso",
    "Ya recibimos tu confirmación. Espera aquí mientras abrimos tu cuenta.",
  ],
  demo: [
    "Preparando tu cuenta",
    "No necesitas confirmar nada. Te llevaremos a las ofertas cuando esté lista.",
  ],
};

function BodegaScene({
  name,
  step,
}: {
  name: string;
  step: "start" | "confirm" | "ready" | "return";
}) {
  const headlines = {
    start: (
      <>
        Tu bodega,
        <br />
        mejor acompañada.
      </>
    ),
    confirm: (
      <>
        Un paso más
        <br />y ya estás dentro.
      </>
    ),
    ready: (
      <>
        Preparamos
        <br />
        tu acceso.
      </>
    ),
    return: (
      <>
        Qué gusto
        <br />
        tenerte de vuelta.
      </>
    ),
  };
  const sign = name.trim() || "Tu bodega";
  return (
    <aside className="access-scene" aria-hidden="true">
      <div className="scene-copy">
        <span>OFELTA · COMPRAS EN GRUPO</span>
        <p key={step}>{headlines[step]}</p>
      </div>
      <div className="scene-store">
        <svg
          className="scene-birds"
          viewBox="0 0 100 40"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        >
          <path d="M4 22q11-3 18 7 4-12 17-13M54 8q8-2 13 5 4-9 13-10M72 30q6-1 10 4 2-7 10-8" />
        </svg>
        <img src="/bodega-rosa.svg" alt="" width="600" height="470" />
        <div className="scene-sign">
          <span
            style={{
              fontSize: `${Math.max(2.8, Math.min(6.3, 78 / sign.length))}cqw`,
            }}
          >
            {sign}
          </span>
        </div>
      </div>
    </aside>
  );
}
export default function CuentaPage() {
  const {
    bodega,
    setBodega,
    auth,
    busy,
    error,
    hasStoredPasskey,
    pending,
    accessStage,
    restoring,
    resetRegistration,
    doRegisterPasskey,
    doLoginPasskey,
    doLogout,
    doDemoFund,
  } = useOutletContext<BodegueroContext>();
  const [slow, setSlow] = useState(false);
  const [discard, setDiscard] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const ip = isIpHostname(location.hostname);
  const supported =
    !ip && window.isSecureContext && !!window.PublicKeyCredential;
  const login = hasStoredPasskey && !pending;
  const stage = accessStage ?? (busy ? "demo" : null);
  const approved =
    stage === "activating" || stage === "recovering" || pending?.sent;
  const waiting =
    stage === "creating" || stage === "confirming" || stage === "login";

  useEffect(() => {
    setSlow(false);
    if (!stage) return;
    const timer = window.setTimeout(() => setSlow(true), 12000);
    return () => window.clearTimeout(timer);
  }, [stage]);

  useEffect(() => {
    if (!stage && (pending || error)) titleRef.current?.focus();
  }, [stage, pending, error]);

  if (restoring)
    return <p role="status">Buscando tu cuenta en este navegador…</p>;

  const nameField = (
    <div className="access-name">
      <label htmlFor="bodega">Nombre de tu bodega</label>
      <input
        id="bodega"
        className="bg-input"
        value={bodega}
        maxLength={80}
        onChange={(e) => {
          setBodega(e.target.value);
          if (auth && e.target.value.trim())
            localStorage.setItem("ofelta_bodega", e.target.value.trim());
        }}
        onBlur={() => {
          if (auth && !bodega.trim())
            setBodega(localStorage.getItem("ofelta_bodega") || "Mi bodega");
        }}
        placeholder="Ej. Bodega Quispe"
        autoComplete="organization"
        disabled={!!busy}
      />
    </div>
  );

  if (auth)
    return (
      <section className="bg-card access">
        <p className="bg-kicker">Mi bodega</p>
        <h1 className="bg-h1" id="cuenta-title">
          Tu cuenta
        </h1>
        <p className="access-ready">
          <BadgeCheck />
          Sesión iniciada{" "}
          {auth.kind === "passkey" ? "con tu llave" : "sin huella"}
        </p>
        <Balance />
        {nameField}
        <Link className="bg-btn-primary block" to="/bodega/ofertas">
          Ver las ofertas <ArrowRight />
        </Link>
        <button className="bg-btn-ghost block" onClick={doLogout}>
          Salir de mi cuenta
        </button>
      </section>
    );

  const heading = stage
    ? messages[stage][0]
    : pending?.sent
      ? "Revisemos la activación"
      : pending
        ? "¡Llave guardada!"
        : login
          ? "Qué bueno verte de nuevo"
          : "Bienvenido a Ofelta";
  const intro =
    !supported && !stage && !pending
      ? "Puedes continuar sin huella en este navegador."
      : stage
        ? messages[stage][1]
        : pending?.sent
          ? "Ya diste las dos aprobaciones. Comprueba si tu cuenta está lista antes de entrar."
          : pending
            ? "Falta una confirmación para activar tu cuenta. Usa la misma llave que acabas de guardar."
            : login
              ? "Tu llave ya está guardada. Solo necesitas una confirmación para entrar."
              : "La primera vez verás dos ventanas. Te acompañamos en cada paso.";

  return (
    <div className="access-layout">
      <section className="bg-card access" aria-labelledby="cuenta-title">
        <p className="bg-kicker">
          {stage === "demo"
            ? "Acceso sin huella"
            : login
              ? "Iniciar sesión"
              : approved
                ? "Dos pasos completados"
                : pending
                  ? "Paso 2 de 2"
                  : "Primera vez · Paso 1 de 2"}
        </p>
        <div aria-live="polite" aria-atomic="true">
          <h1 ref={titleRef} tabIndex={-1} className="bg-h1" id="cuenta-title">
            {heading}
          </h1>
          <p className="access-intro">{intro}</p>
        </div>
        {!login && !pending && !busy ? (
          nameField
        ) : (
          <p className="access-shop">{pending?.name || bodega}</p>
        )}
        {!login && stage !== "demo" && supported && (
          <ol className="access-path" aria-label="Registro con llave de acceso">
            <li
              className={pending ? "complete" : "current"}
              aria-current={!pending ? "step" : undefined}
            >
              <span>{pending ? <Check size={18} /> : 1}</span>
              <div>
                <strong>
                  {pending ? "Llave guardada" : "Guarda tu llave"}
                </strong>
                {!pending && (
                  <p>
                    Acepta crear una «llave de acceso» con tu huella, rostro o
                    PIN.
                  </p>
                )}
              </div>
            </li>
            <li
              className={approved ? "complete" : pending ? "current" : ""}
              aria-current={pending && !approved ? "step" : undefined}
            >
              <span>{approved ? <Check size={18} /> : 2}</span>
              <div>
                <strong>
                  {approved ? "Identidad confirmada" : "Confirma que eres tú"}
                </strong>
                {!approved && (
                  <p>
                    {pending
                      ? "Toca «Confirmar mi llave». Esta segunda ventana es normal."
                      : "Vuelve aquí y usa tu llave otra vez. En los siguientes ingresos bastará una confirmación."}
                  </p>
                )}
              </div>
            </li>
          </ol>
        )}
        {!supported && (
          <p className="access-alert" role="note">
            Aquí no se puede abrir la verificación de tu dispositivo.{" "}
            {location.hostname === "127.0.0.1" ? (
              <a href={localhostUrlForCurrentPath()}>Abrir en localhost</a>
            ) : (
              "Abre Ofelta en un navegador compatible con una conexión segura."
            )}
          </p>
        )}
        {error && !busy && (
          <p role="alert" className="access-alert">
            {error}
          </p>
        )}
        {stage ? (
          <div className="access-progress" role="status">
            <LoaderCircle aria-hidden="true" />
            {slow
              ? waiting
                ? "¿No ves la ventana? Revisa tu dispositivo o el celular que usaste. Si la cierras, podrás reintentar este paso."
                : "Está tardando más de lo habitual. Revisa tu conexión y mantén abierta esta página."
              : waiting
                ? "Esperando tu confirmación…"
                : "Un momento, por favor…"}
          </div>
        ) : (
          <>
            {supported && (
              <button
                className="bg-btn-primary block"
                disabled={!login && !pending && !bodega.trim()}
                onClick={login ? doLoginPasskey : doRegisterPasskey}
              >
                <FingerprintPattern size={23} />
                {login
                  ? "Entrar con mi llave"
                  : pending?.sent
                    ? "Revisar activación"
                    : pending
                      ? "Confirmar mi llave"
                      : "Crear mi llave de acceso"}
              </button>
            )}
            {supported && !pending && !login && !bodega.trim() && (
              <p className="access-hint">
                Escribe el nombre para habilitar los botones.
              </p>
            )}
            {pending &&
              !pending.sent &&
              (discard ? (
                <div className="access-reset">
                  <p>
                    Si vuelves al inicio, perderás este avance. La llave seguirá
                    en tu dispositivo.
                  </p>
                  <button onClick={() => setDiscard(false)}>
                    Seguir en el paso 2
                  </button>
                  <button
                    onClick={() => {
                      setDiscard(false);
                      resetRegistration();
                    }}
                  >
                    Descartar avance
                  </button>
                </div>
              ) : (
                <button
                  className="access-link"
                  onClick={() => setDiscard(true)}
                >
                  No encuentro mi llave
                </button>
              ))}
            {!pending && (
              <button
                className="bg-btn-ghost block"
                disabled={!bodega.trim()}
                onClick={doDemoFund}
              >
                <MonitorSmartphone size={20} />
                Continuar sin huella
              </button>
            )}
            {!pending && (
              <p className="access-hint">
                {login
                  ? "Sin huella entrarás a una cuenta distinta en este navegador."
                  : "La cuenta sin huella se guarda solo en este navegador."}
              </p>
            )}
          </>
        )}
        {supported && !approved && stage !== "demo" && (
          <details className="access-help">
            <summary>
              <Smartphone size={18} />
              ¿Usas tu celular desde una computadora?
            </summary>
            <p>
              Elige la opción de usar otro dispositivo. Activa Bluetooth en
              ambos, acerca el celular y escanea el código QR con la cámara.
              Aprueba en el celular y vuelve a esta pantalla.
            </p>
            {!login && (
              <p>
                Si aparece otro QR en el paso 2, escanéalo con el mismo celular.
              </p>
            )}
          </details>
        )}
      </section>
      <BodegaScene
        name={pending?.name || bodega}
        step={
          login
            ? "return"
            : approved || stage === "demo"
              ? "ready"
              : pending
                ? "confirm"
                : "start"
        }
      />
    </div>
  );
}
