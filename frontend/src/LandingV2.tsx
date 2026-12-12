import { t, artwork } from "./lib/i18n";
import { useState } from "react";
import { ArrowRight, Boxes, CircleArrowDown, Minus, Plus, UsersRound, ShieldCheck, Store, TrendingDown } from "lucide-react";
import Brand, { StellarBrand } from "./Brand";
import "./styles/landing.css";

const products = [
  { name: t("Aceite de girasol"), pack: t("Caja de 12 botellas de 1 L"), single: 52, group: 41 },
  { name: t("Agua de 3 L"), pack: t("Pack de 6 botellas"), single: 38, group: 31 },
  { name: t("Conserva de pescado"), pack: t("Caja de 24 latas"), single: 64, group: 52 },
];

function PriceDemo() {
  const [shops, setShops] = useState(11);
  const price = shops >= 20 ? 41 : shops >= 12 ? 46 : 52;
  return (
    <div className="lp-demo">
      <div className="lp-demo-head">
        <label htmlFor="shops">{t("Bodegas en el pedido")}</label>
        <b>{shops} {t("de 20")}</b>
      </div>
      <div className="lp-neighbors" aria-hidden="true">
        {Array.from({length: 20}, (_, i) => <Store key={i} className={i < shops ? "joined" : ""}/>)}
      </div>
      <input id="shops" type="range" min="5" max="20" value={shops}
        onChange={e => setShops(e.target.valueAsNumber)} />
      <div className="lp-demo-scale"><span>5 · S/52</span><span>12 · S/46</span><span>20 · S/41</span></div>
      <div className="lp-demo-price-row" aria-live="polite">
        <span className="lp-demo-price" key={price}>S/{price}</span>
        {price < 52 && <s className="lp-demo-was">S/52</s>}
        <span>{t("por caja")}</span>
      </div>
      <button className="lp-demo-btn" onClick={() => setShops(shops === 20 ? 5 : shops + 1)}>
        {shops === 20 ? t("Volver al inicio") : t("Sumar una bodega")}
      </button>
    </div>
  );
}

function Savings() {
  const [counts, setCounts] = useState([1, 0, 0]);
  function change(index: number, delta: number) {
    setCounts(current => current.map((n, i) => i === index ? n + delta : n));
  }
  const total = (key: "single" | "group") => products.reduce((sum, p, i) => sum + p[key] * counts[i], 0);
  const single = total("single");
  const group = total("group");
  return (
    <section id="ahorro" className="lp-calc">
      <div className="lp-width lp-pair">
        <div>
          <small>{t("Ahora te toca a ti")}</small>
          <h2>{t("¿Cuánto ahorrarías en tu bodega?")}</h2>
          <p>{t("Arma una compra de ejemplo. Cambia las cantidades para comparar cuánto pagarías por tu cuenta y en grupo.")}</p>
          {products.map(({name, pack}, i) => (
            <div className="lp-item" key={name}>
              <img loading="lazy" src={`/producto-${i}.webp`} alt="" />
              <div><strong>{name}</strong><span>{pack}</span></div>
              <div className="lp-count">
                <button aria-label={t("Quitar: {0}", name)} disabled={!counts[i]} onClick={() => change(i,-1)}><Minus size={18}/></button>
                <b>{counts[i]}</b>
                <button aria-label={t("Agregar: {0}", name)} disabled={counts[i] >= 99} onClick={() => change(i,1)}><Plus size={18}/></button>
              </div>
            </div>
          ))}
        </div>
        <div className="lp-receipt" aria-live="polite">
          <Brand/>
          <small>{t("Tu compra de ejemplo")}</small>
          {products.map((p,i) => counts[i] > 0 && (
            <div key={p.name}><span>{counts[i]} × {p.name}</span><b>S/{counts[i]*p.group}</b></div>
          ))}
          <hr/>
          <div>{t("Por tu cuenta")} <s>S/{single}</s></div>
          <div>{t("En grupo")} <b>S/{group}</b></div>
          <div className="lp-total">{t("Ahorrarías")} <b>S/{single-group}</b></div>
          <p>{t("Precios referenciales en soles. Este cálculo no reserva productos ni genera cobros.")}</p>
        </div>
      </div>
    </section>
  );
}

const FAQS = [
  [t("¿Tengo que conocer a las otras bodegas?"), t("No. Puedes entrar a un grupo abierto desde las ofertas. Verás cuántas bodegas ya se sumaron y cuántas faltan.")],
  [t("¿Puedo comprar una sola caja?"), t("Sí. Cada oferta indica su presentación: una caja de aceite, un pack de agua o una caja de conservas. El grupo reúne el volumen que pide la distribuidora.")],
  [t("¿Quién pone la fecha de cierre?"), t("La distribuidora define hasta cuándo vale su oferta. Revisa la fecha en la ficha antes de unirte.")],
  [t("¿El precio baja con cada bodega?"), t("Baja por tramos. Por ejemplo, si el siguiente descuento empieza con 12 bodegas, el precio se mantiene hasta que se suma la número 12.")],
  [t("¿Qué pasa si el grupo no alcanza el mínimo?"), t("En un pedido con depósito, al cierre se devuelve el monto completo. No necesitas pedirle el dinero a quien organizó el grupo.")],
  [t("¿Puedo entrar sin huella?"), t("Sí. Elige «Continuar sin huella» para usar una cuenta guardada en este navegador.")],
  [t("¿Puedo hacer una compra real hoy?"), t("Por ahora puedes recorrer las ofertas y probar el flujo con fondos y participantes simulados. No hay cobros ni entregas reales.")],
];
export default function LandingV2({ goApp, login }: { goApp: () => void; login: () => void }) {
  const enter = <button className="enter" onClick={goApp}>{t("Ver las ofertas")} <ArrowRight aria-hidden="true" /></button>;
  return (
    <div className="lp">
      <a href="#contenido" className="bg-skip">{t("Saltar al contenido")}</a>
      <header className="lp-width">
        <a href="#contenido" aria-label={t("Ofelta, inicio")}><Brand /></a>
        <nav aria-label={t("Principal")}>
          <a href="#como-baja">{t("Cómo funciona")}</a>
          <a href="#tu-plata">{t("Tu dinero")}</a>
          <a href="#ahorro">{t("Calcula tu ahorro")}</a>
          <a href="#preguntas">{t("Preguntas frecuentes")}</a>
        </nav>
        <button className="login" onClick={login}><Store size={20} /> {t("Mi bodega")}</button>
      </header>
      <main id="contenido">
        <section className="lp-hero lp-width">
          <div>
            <div className="origin"><span /> {t("Para bodegas del Perú")}</div>
            <h1>{t("Compra en")} <br/>{t("grupo.")}<br/><em>{t("Paga menos.")}<svg viewBox="0 0 480 26" aria-hidden="true"><path d="M3 22Q178 -11 473 11Q491 17 449 17Q208 7 9 26Z"/></svg></em></h1>
            <p>{t("Júntate con otras bodegas y consigue precios de mayorista desde una sola caja.")}</p>
            <div className="actions">{enter}<a href="#como-baja"><CircleArrowDown size={21}/>{t("Cómo funciona")}</a></div>
          </div>
          <div className="groceries">
            <img src={artwork("/bolsa.svg")} alt={t("Bolsa de Ofelta con aceite, leche, pan y conservas")} />
            <div className="stamp"><span>{t("AHORRA")}</span><b>S/11</b><span>{t("POR CAJA*")}</span></div>
          </div>
        </section>
        <div className="paper">
          <div className="benefits lp-width">
            <div><Boxes/><span><strong>{t("Desde una caja")}</strong>{t("Sin comprar de más.")}</span></div>
            <div><TrendingDown/><span><strong>{t("Precio por grupo")}</strong>{t("Más bodegas, mejor precio.")}</span></div>
            <div><ShieldCheck/><span><strong>{t("Dinero protegido")}</strong>{t("Si no se junta, vuelve a ti.")}</span></div>
          </div>
          <section className="lp-intro lp-width lp-pair" id="historia">
            <img src={artwork("/bodega-rosa.svg")} alt={t("Rosa detrás del mostrador de su bodega de barrio")} loading="lazy" width="600" height="470"/>
            <div>
              <small>{t("Una mañana en la bodega · Historia ilustrativa")}</small>
              <h2>{t("A Rosa le queda una botella de aceite.")}</h2>
              <p>{t("Necesita reponer una caja. Le cuesta S/52. La distribuidora se la dejaría a S/41 si el pedido fuera de veinte cajas.")}</p>
              <p>{t("Comprar veinte le ocuparía el almacén y la dejaría sin plata para el resto de la semana.")}</p>
              <strong>{t("¿Y si otras 19 bodegas también necesitan una caja?")}</strong>
            </div>
          </section>
          <section className="lp-stripe" id="como-baja">
            <div className="lp-width lp-pair">
              <div>
                <small>{t("Cómo funciona")}</small>
                <h2>{t("Una caja para cada una. Un solo pedido.")}</h2>
                <p>{t("Rosa encuentra un grupo en Ofelta y se suma. Ya son once bodegas. Cuando se sume una más, el precio bajará de S/52 a S/46 para todas.")}</p>
                <p><strong>{t("Prueba sumar una bodega")}</strong> {t("o mueve la barra hasta llegar a veinte.")}</p>
                <p className="example">{t("* Ejemplo de una caja de 12 botellas de aceite. Cada distribuidora define sus precios, cantidades mínimas y fecha de cierre.")}</p>
              </div>
              <PriceDemo/>
            </div>
          </section>
          <section className="lp-close lp-width" id="tu-plata">
            <small>{t("El día del cierre")}</small>
            <h2>{t("¿Qué pasa con los S/52 de Rosa?")}</h2>
            <p>{t("En un pedido con depósito, el dinero queda guardado hasta la fecha de cierre. En este ejemplo, el mínimo son cinco bodegas.")}</p>
            <div className="lp-outcomes">
              <article id="recojo"><Boxes/><h3>{t("Se juntan 20")}</h3><p>{t("La caja queda en S/41. Rosa coordina el recojo y recupera la diferencia.")}</p><b>{t("Vuelven S/11")}</b></article>
              <article><TrendingDown/><h3>{t("Se juntan 12")}</h3><p>{t("También hay pedido. Se alcanza el segundo precio y cada caja cuesta S/46.")}</p><b>{t("Vuelven S/6")}</b></article>
              <article><ShieldCheck/><h3>{t("Se juntan solo 4")}</h3><p>{t("No se alcanza el mínimo. Se cancela el pedido y se devuelve todo el depósito.")}</p><b>{t("Vuelven S/52")}</b></article>
            </div>
            <aside className="lp-ending">
              <Store aria-hidden="true"/>
              <div><small>{t("Al día siguiente")}</small>
                <h3>{t("Rosa vuelve a llenar su estante.")}</h3>
                <p>{t("Esta vez se sumaron las veinte bodegas. Rosa recogió su caja de aceite y le quedaron S/11 para reponer otros productos.")}</p>
              </div>
            </aside>
          </section>
          <Savings/>
          <section className="lp-width lp-start lp-pair" id="primer-pedido">
            <div>
              <small>{t("Tu primer pedido")}</small>
              <h2>{t("¿Te sumas o empiezas tú?")}</h2>
              <p>{t("Entra con el nombre de tu bodega. Puedes usar tu huella o continuar desde este navegador sin ella.")}</p>
              {enter}
            </div>
            <div>
              <article><UsersRound/><div><h3>{t("Únete a una oferta")}</h3><p>{t("Si ya hay un grupo para lo que necesitas, revisa el precio, los cupos y el día de cierre. Elige «Unirme a esta oferta» para entrar a la sala.")}</p></div></article>
              <article><Store/><div><h3>{t("Crea tu propia colecta")}</h3><p>{t("Si prefieres abrir otro grupo, busca «Crea tu propia colecta» al final de las ofertas. Elige un producto del catálogo y tu bodega será la primera.")}</p></div></article>
            </div>
          </section>
          <section className="faq lp-width" id="preguntas">
            <small>{t("Antes de entrar")}</small>
            <h2>{t("Preguntas frecuentes")}</h2>
            {FAQS.map(([q,a]) => <details key={q}><summary>{q}<Plus/></summary><p>{a}</p></details>)}
          </section>
        </div>
        <section className="lp-finale lp-width">
          <img src={artwork("/bolsa.svg")} loading="lazy" alt=""/>
          <div><h2>{t("¿Qué te falta en el estante?")}</h2>{enter}
            <p>{t("Estás en un entorno de prueba con fondos y participantes simulados.")}</p>
          </div>
        </section>
      </main>
      <footer className="lp-width"><StellarBrand/><a href="#contenido">{t("Volver arriba ↑")}</a></footer>
    </div>
  );
}
