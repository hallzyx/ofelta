import { t } from "../lib/i18n";
import Brand from "../Brand";
import { useEffect, useState } from "react";
import {
  Link,
  Navigate,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  Check,
  CircleUserRound,
  LayoutGrid,
  UsersRound,
  ReceiptText,
  LogIn,
  LogOut,
} from "lucide-react";
import { getDemoKeypair } from "../lib/ofelta";
import {
  disconnectPasskey,
  getStoredPasskeyIdentity,
  loginWithPasskey,
  reconnectStoredPasskey,
  interrupted,
  createBodegaKey,
  finishRegistration,
  pendingRegistration,
  discardRegistration,
} from "../lib/passkey";
import "../styles/bodeguero.css";

import "../styles/commerce.css";
const LOGGED_OUT_KEY = "ofelta_logged_out";
export type Auth =
  | { kind: "passkey"; walletId: string; keyId: string }
  | { kind: "demo"; pubkey: string }
  | null;

/** true si la app se abrió por IP (127.0.0.1, 192.168.x.x…): WebAuthn exige un dominio, no una IP. */
export function isIpHostname(hostname: string): boolean {
  return /^\d{1,3}(\.\d{1,3}){3}$/.test(hostname) || hostname.includes(":");
}

/** La misma ruta/puerto pero en localhost (donde la huella sí es válida). */
export function localhostUrlForCurrentPath(): string {
  const { protocol, port, pathname, search } = window.location;
  return `${protocol}//localhost${port ? `:${port}` : ""}${pathname}${search}`;
}

type AccessStage =
  | "creating"
  | "confirming"
  | "activating"
  | "login"
  | "checking"
  | "recovering"
  | null;

type RoomSection = "mis-pedidos" | "mis-colectas" | null;

export interface BodegueroContext {
  setRoomSection: (section: RoomSection) => void;
  bodega: string;
  setBodega: (v: string) => void;
  auth: Auth;
  busy: string | null;
  error: string | null;
  hasStoredPasskey: boolean;
  pending: ReturnType<typeof pendingRegistration>;
  restoring: boolean;
  accessStage: AccessStage;
  resetRegistration: () => void;
  doRegisterPasskey: () => void;
  doLoginPasskey: () => void;
  doLogout: () => void;
  doDemoFund: () => void;
}
const TITLES: Record<string, string> = {
  "/bodega/cuenta": t("Mi cuenta"),
  "/bodega/mis-pedidos": t("Mis pedidos"),
  "/bodega/mis-colectas": t("Mis colectas"),
  "/bodega/ofertas": t("Ofertas de hoy"),
};
export default function BodegueroShell() {
  const navigate = useNavigate();
  const location = useLocation();
  const [pending, setPending] = useState(pendingRegistration);
  const [accessStage, setAccessStage] = useState<AccessStage>(null);
  const [restoring, setRestoring] = useState(true);
  const [roomSection, setRoomSection] = useState<RoomSection>(null);
  const [welcome, setWelcome] = useState("");
  const [bodega, setBodega] = useState(
    () => pending?.name ?? (localStorage.getItem("ofelta_bodega") || ""),
  );
  const [auth, setAuth] = useState<Auth>(null);
  const [hasStoredPasskey, setHasStoredPasskey] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  // No esperar a la red para reconocer una cuenta guardada.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const stored = await getStoredPasskeyIdentity();
        if (cancelled) return;
        setHasStoredPasskey(!!stored);
        if (
          localStorage.getItem(LOGGED_OUT_KEY) === "1" ||
          pendingRegistration()
        )
          return;
        let identity: Auth = null;
        if (localStorage.getItem("ofelta_demo_ready") === "1") {
          identity = { kind: "demo", pubkey: getDemoKeypair().publicKey() };
        } else if (stored) {
          const saved = await reconnectStoredPasskey();
          if (saved) identity = { kind: "passkey", ...saved };
        }
        if (!cancelled && identity) {
          setAuth(identity);
        }
      } catch {
        /* Se puede volver a entrar manualmente. */
      } finally {
        if (!cancelled) setRestoring(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Cada página con su pestaña y el scroll arriba al cambiar de ruta.
  useEffect(() => {
    document.title = (TITLES[location.pathname] ?? t("Tu pedido")) + " · OFELTA";
    if (location.hash)
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [location.pathname]);

  const back = new URLSearchParams(location.search).get("volver") || "";
  const destination =
    /^\/bodega\/(?:ofertas\/\d+|mis-pedidos|mis-colectas|sala\/[\da-f-]+)(?:\?crear=1)?$/.test(
      back,
    )
      ? back
      : "/bodega/ofertas";
  useEffect(() => {
    if (!welcome) return;
    const timer = setTimeout(() => setWelcome(""), 4000);
    return () => clearTimeout(timer);
  }, [welcome]);
  function resetRegistration() {
    if (busy) return;
    discardRegistration();
    setPending(null);
    setBodega(localStorage.getItem("ofelta_bodega") || "");
    setError(null);
  }

  async function access(mode: "register" | "login") {
    if (busy || restoring || auth) return;
    setError(null);
    if (
      !window.PublicKeyCredential ||
      isIpHostname(window.location.hostname) ||
      !window.isSecureContext
    ) {
      setError(
        t("No podemos abrir la verificación aquí. Usa un navegador compatible o continúa sin huella."),
      );
      return;
    }
    if (!document.hasFocus()) {
      setError(t("Vuelve a esta pestaña y toca el botón otra vez."));
      return;
    }
    const login = mode === "login";
    const creating = !login && !pending;
    const name = pending?.name ?? bodega.trim();
    if (creating && !name) return;
    let approved = false;
    let closed = false;
    const afterApproval = () => {
      approved = true;
      setAccessStage(login || pending?.sent ? "checking" : "activating");
    };
    setBusy(t("Verificando tu acceso…"));
    setAccessStage(
      login
        ? "login"
        : creating
          ? "creating"
          : pending?.sent
            ? "recovering"
            : "confirming",
    );
    try {
      if (creating) {
        await createBodegaKey(name);
        setBodega(name);
        return;
      }
      if (pending?.sent) {
        localStorage.setItem(LOGGED_OUT_KEY, "1");
        localStorage.setItem("ofelta_bodega", name);
      }
      const res = login
        ? await loginWithPasskey(afterApproval)
        : await finishRegistration(afterApproval, () => {
            closed = true;
          });
      localStorage.setItem("ofelta_bodega", name);
      localStorage.removeItem(LOGGED_OUT_KEY);
      localStorage.removeItem("ofelta_demo_ready");
      setHasStoredPasskey(true);
      setAuth({ kind: "passkey", walletId: res.walletId, keyId: res.keyId });
      setWelcome(login ? t("Sesión iniciada") : t("Tu cuenta está lista"));
      navigate(destination, { replace: true });
    } catch (err) {
      const cancelled = closed || interrupted(err);
      const next = pendingRegistration();
      if (pending?.sent && !next) {
        setHasStoredPasskey(true);
        setError(
          t("Tu cuenta ya está activa. Solo falta iniciar sesión con tu llave."),
        );
      } else if (next?.sent) {
        setError(
          t("Recibimos tu confirmación. Falta comprobar la activación. Revisa tu conexión y vuelve a consultar."),
        );
      } else if (next) {
        setError(
          approved
            ? t("Confirmaste tu llave, pero la activación no terminó. Revisa tu conexión y repite solo el paso 2.")
            : cancelled
              ? t("La ventana se cerró o se acabó el tiempo. Tu llave sigue guardada. Solo falta el paso 2.")
              : t("No pudimos confirmar tu llave. Usa el mismo dispositivo y la misma llave del paso 1."),
        );
      } else if (login) {
        setError(
          cancelled
            ? t("Se cerró la ventana de acceso. Tu cuenta sigue guardada. Intenta entrar de nuevo.")
            : t("No pudimos verificar tu acceso. Revisa tu conexión y vuelve a usar tu llave guardada."),
        );
      } else {
        setError(
          cancelled
            ? t("La ventana se cerró antes de terminar. Puedes volver a intentar el paso 1.")
            : t("No pudimos guardar tu llave. Revisa que el dispositivo tenga un bloqueo de pantalla y vuelve a intentarlo."),
        );
      }
    } finally {
      setPending(pendingRegistration());
      setBusy(null);
      setAccessStage(null);
    }
  }
  async function doDemoFund() {
    if (busy || restoring || pending) return;
    setBusy(t("Preparando tu cuenta…"));
    setError(null);
    try {
      const kp = getDemoKeypair();
      setWelcome(t("Sesión iniciada"));
      localStorage.setItem("ofelta_demo_ready", "1");
      localStorage.removeItem(LOGGED_OUT_KEY);
      localStorage.setItem("ofelta_bodega", bodega);
      setAuth({ kind: "demo", pubkey: kp.publicKey() });
      navigate(destination, { replace: true });
    } catch {
      setError(t("No se pudo preparar tu cuenta. Toca otra vez."));
    } finally {
      setBusy(null);
    }
  }

  // Cierra la sesión en este navegador: no vuelve sola al recargar (marca
  // persistente) y reingresar exige la huella una vez. El registro guardado
  // se conserva para poder volver con el login de un solo paso.
  function doLogout() {
    setWelcome("");
    disconnectPasskey();
    if (auth?.kind === "demo") {
      localStorage.removeItem("ofelta_demo_ready");
    }
    localStorage.setItem(LOGGED_OUT_KEY, "1");
    setAuth(null);
    setError(null);

    navigate("/bodega/ofertas", { replace: true });
  }

  const ctx: BodegueroContext = {
    setRoomSection,
    bodega,
    setBodega,
    auth,
    busy,
    error,
    pending,
    accessStage,
    restoring,
    resetRegistration,
    hasStoredPasskey,
    doRegisterPasskey: () => access("register"),
    doLoginPasskey: () => access("login"),
    doLogout,
    doDemoFund,
  };
  const accountPage = location.pathname === "/bodega/cuenta";
  const publicPage = accountPage || location.pathname === "/bodega/ofertas";
  const links = [
    { to: "ofertas", label: t("Ofertas"), Icon: LayoutGrid },
    ...(auth
      ? [
          { to: "mis-pedidos", label: t("Mis pedidos"), Icon: ReceiptText },
          { to: "mis-colectas", label: t("Mis colectas"), Icon: UsersRound },
          { to: "cuenta", label: t("Mi cuenta"), Icon: CircleUserRound },
        ]
      : []),
  ];
  const nav = links.map(({ to, label, Icon }) =>
    roomSection === to ? (
      <Link
        key={to}
        to={"/bodega/" + to}
        className="bg-tab is-on"
        aria-current="location"
      >
        <Icon size={20} />
        {label}
      </Link>
    ) : (
      <NavLink
        key={to}
        to={"/bodega/" + to}
        className={({ isActive }) => "bg-tab" + (isActive ? " is-on" : "")}
      >
        <Icon size={20} />
        {label}
      </NavLink>
    ),
  );
  return (
    <div className={"bg commerce" + (auth ? " signed" : " guest")}>
      <a className="bg-skip" href="#contenido-bg">
        {t("Saltar al contenido")}
      </a>
      {(!accountPage || auth) && (
        <header className="bg-head">
          <div className="bg-head-in">
            <Link className="bg-brand" to="/" aria-label={t("Ofelta, inicio")}>
              <Brand />
            </Link>
            <nav className="bg-tabs" aria-label={t("Tu bodega")}>
              {nav}
            </nav>
            {auth ? (
              <button className="bg-logout" onClick={doLogout}>
                <LogOut size={17} />
                {t("Cerrar sesión")}
              </button>
            ) : !restoring ? (
              <Link className="shop-login" to="/bodega/cuenta">
                <LogIn size={18} />
                {pending ? t("Continuar registro") : t("Iniciar sesión")}
              </Link>
            ) : null}
          </div>
        </header>
      )}
      <main id="contenido-bg" className="bg-main">
        {welcome && (
          <div className="access-welcome" role="status">
            <Check size={20} />
            {welcome} · {bodega}
            <button onClick={() => setWelcome("")} aria-label={t("Cerrar aviso")}>
              ×
            </button>
          </div>
        )}
        {publicPage || auth ? (
          <Outlet context={ctx} />
        ) : restoring ? (
          <p role="status">{t("Revisando tu cuenta…")}</p>
        ) : (
          <Navigate
            to={
              "/bodega/cuenta?volver=" +
              encodeURIComponent(location.pathname + location.search)
            }
            replace
          />
        )}
      </main>
      {auth && (
        <nav className="bg-bottomnav" aria-label={t("Tu bodega")}>
          {nav}
        </nav>
      )}
    </div>
  );
}
