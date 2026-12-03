import { Link, Navigate, Route, Routes } from "react-router-dom";
import DetalleJugador from "./paginas/DetalleJugador.jsx";
import ListaJugadores from "./paginas/ListaJugadores.jsx";
import NoEncontrada from "./paginas/NoEncontrada.jsx";
import Login from "./paginas/Login.jsx";
import FormularioJugador from "./paginas/FormularioJugador.jsx";
import BotonSesion from "./componentes/BotonSesion.jsx";
import RutaProtegida from "./componentes/RutaProtegida.jsx";

export default function App() {
  return (
    <>
      <header className="barra">
        <Link to="/" className="marca">⚽ Torneo · Grupo 2</Link>
        <BotonSesion/>
      </header>
      <main className="contenido">
        <Routes>
          <Route path="/" element={<Navigate to="/jugadores" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/jugadores" element={<ListaJugadores />} />
          <Route path="/jugadores/:id" element={<DetalleJugador />} />

          {/* Rutas protegidas: RutaProtegida decide si se ven o si va a /login */}
          <Route element={<RutaProtegida />}>
            <Route path="/jugadores/nuevo" element={<FormularioJugador />} />
            <Route path="/jugadores/:id/editar" element={<FormularioJugador />} />
          </Route>

          <Route path="*" element={<NoEncontrada />} />
        </Routes>
      </main>
    </>
  );
}
