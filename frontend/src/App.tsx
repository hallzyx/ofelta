import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";
import PitchPage from "./pages/PitchPage";
import LandingV2 from "./LandingV2";
import BodegueroShell from "./pages/BodegueroShell";
import CuentaPage from "./pages/CuentaPage";
import PedidoPage from "./pages/PedidoPage";
import MisPedidosPage from "./pages/MisPedidosPage";
import OfertasPage from "./pages/OfertasPage";
import SalaPage from "./pages/SalaPage";
import NotFoundPage from "./pages/NotFoundPage";
import "./styles/bodeguero.css";

function LandingPage() {
  const navigate = useNavigate();
  return (
    <LandingV2
      goApp={() => navigate("/bodega/ofertas")}
      login={() => navigate("/bodega/cuenta")}
    />
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/PPT" element={<PitchPage />} />
        <Route path="/" element={<LandingPage />} />
        <Route path="/bodega" element={<BodegueroShell />}>
          <Route index element={<Navigate to="/bodega/ofertas" replace />} />
          <Route path="cuenta" element={<CuentaPage />} />
          <Route path="mis-pedidos" element={<MisPedidosPage />} />
          <Route path="mis-colectas" element={<MisPedidosPage personal />} />
          <Route path="sala/:id" element={<SalaPage />} />
          {["pedido", "confirmar", "listo"].map((path) => (
            <Route
              key={path}
              path={path}
              element={<Navigate replace to="/bodega/ofertas" />}
            />
          ))}
          <Route path="ofertas" element={<OfertasPage />} />
          <Route path="ofertas/:id" element={<PedidoPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
