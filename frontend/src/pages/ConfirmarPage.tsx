import { t } from "../lib/i18n";
import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FingerprintPattern, LoaderCircle, ShieldCheck } from "lucide-react";
import { checkout, type Identity, type Offer } from "../lib/api";

export default function ConfirmarPage({
  onSending,
  auth,
  name,
  offer,
  personal,
  quantity,
  units,
  balance,
  rate,
}: {
  onSending: (value: boolean) => void;
  auth: Identity;
  name: string;
  offer: Offer;
  personal: boolean;
  quantity: string;
  units: number;
  balance: number;
  rate: number;
}) {
  const navigate = useNavigate();
  const request = useRef(crypto.randomUUID());
  const [stage, setStage] = useState("");
  const [error, setError] = useState("");
  const total = units * offer.price_pen;
  const biometric = auth.kind === "passkey";
  async function pay() {
    if (stage) return;
    onSending(true);
    setError("");
    setStage(
      biometric ? t("Confirma una vez con tu llave.") : t("Autorizando tu reserva…"),
    );
    try {
      const order = await checkout(
        auth,
        offer,
        personal,
        units,
        name,
        request.current,
        () => setStage(t("Enviando tu pedido…")),
      );
      navigate("/bodega/sala/" + order.id, {
        replace: true,
        state: { fresh: true },
      });
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : t("Revisa Mis pedidos antes de volver a intentar."),
      );
      onSending(false);
      setStage("");
    }
  }
  return (
    <aside className="panel">
      <small>{t("Paso 2 de 2 ·")} {personal ? t("Nueva colecta") : t("Tu pedido")}</small>
      <h2>{t("Confirma tu reserva")}</h2>
      <div className="line">
        {quantity} × S/{offer.price_pen}
        <b>S/{total}</b>
      </div>
      <div className="line">
        {t("Saldo disponible")} <b>S/{balance}</b>
      </div>
      <div className="line">
        {t("Te quedarán")} <b>S/{balance - total}</b>
      </div>
      <div className="line sum">
        {t("A reservar")} <b>S/{total}</b>
      </div>
      <div className="currency-detail">
        {(total / rate).toFixed(7)} USDZ · 1 USDZ = S/{rate.toFixed(2)}
      </div>
      <div className="protection">
        <ShieldCheck />
        <span>
          {t("El dinero queda reservado hasta el cierre. Si no se juntan")}{" "}
          {offer.target} {t("bodegas, vuelven los S/")}{total} {t("completos.")}
        </span>
      </div>
      {error && (
        <p className="access-alert" role="alert">
          {error} <Link to="/bodega/mis-pedidos">{t("Ver mis pedidos")}</Link>
        </p>
      )}
      <button className="pay" disabled={!!stage} onClick={pay}>
        {stage ? (
          <>
            <LoaderCircle className="spin" />
            {stage}
          </>
        ) : (
          <>
            {biometric && <FingerprintPattern />}
            {personal ? t("Crear y reservar") : t("Confirmar pago de")} S/{total}
          </>
        )}
      </button>
      <p className="note">
        {t("Stellar Testnet. No se cobra dinero real.")}
      </p>
    </aside>
  );
}
