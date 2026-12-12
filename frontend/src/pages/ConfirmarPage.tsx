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
      biometric ? "Confirma una vez con tu llave." : "Autorizando tu reserva…",
    );
    try {
      const order = await checkout(
        auth,
        offer,
        personal,
        units,
        name,
        request.current,
        () => setStage("Enviando tu pedido…"),
      );
      navigate("/bodega/sala/" + order.id, {
        replace: true,
        state: { fresh: true },
      });
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Revisa Mis pedidos antes de volver a intentar.",
      );
      onSending(false);
      setStage("");
    }
  }
  return (
    <aside className="panel">
      <small>Paso 2 de 2 · {personal ? "Nueva colecta" : "Tu pedido"}</small>
      <h2>Confirma tu reserva</h2>
      <div className="line">
        {quantity} × S/{offer.price_pen}
        <b>S/{total}</b>
      </div>
      <div className="line">
        Saldo disponible <b>S/{balance}</b>
      </div>
      <div className="line">
        Te quedarán <b>S/{balance - total}</b>
      </div>
      <div className="line sum">
        A reservar <b>S/{total}</b>
      </div>
      <div className="currency-detail">
        {(total / rate).toFixed(7)} USDZ · 1 USDZ = S/{rate.toFixed(2)}
      </div>
      <div className="protection">
        <ShieldCheck />
        <span>
          El dinero queda reservado hasta el cierre. Si no se juntan{" "}
          {offer.target} bodegas, vuelven los S/{total} completos.
        </span>
      </div>
      {error && (
        <p className="access-alert" role="alert">
          {error} <Link to="/bodega/mis-pedidos">Ver mis pedidos</Link>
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
            {personal ? "Crear y reservar" : "Confirmar pago de"} S/{total}
          </>
        )}
      </button>
      <p className="note">
        Stellar Testnet. No se cobra dinero real.
      </p>
    </aside>
  );
}
