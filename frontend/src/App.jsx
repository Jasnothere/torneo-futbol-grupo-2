import { Link, Navigate, Route, Routes } from "react-router-dom";
import DetalleJugador from "./paginas/DetalleJugador.jsx";
import ListaJugadores from "./paginas/ListaJugadores.jsx";
import NoEncontrada from "./paginas/NoEncontrada.jsx";
import BotonSesion from "./componentes/BotonSesion.jsx";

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
          <Route path="/jugadores" element={<ListaJugadores />} />
          <Route path="/jugadores/:id" element={<DetalleJugador />} />
          <Route path="*" element={<NoEncontrada />} />
        </Routes>
      </main>
    </>
  );
}
