import { Link, Navigate, Route, Routes } from "react-router-dom";
import Inicio from "./paginas/Inicio.jsx";
import NoEncontrada from "./paginas/NoEncontrada.jsx";
import BotonSesion from "./componentes/BotonSesion.jsx";

export default function App() {
  return (
    <>
      <header className="barra">
        <Link to="/" className="marca">⚽ Torneo · Grupo 2</Link>
        {/* Aquí irá el botón de Google (Isabella) */}
        <BotonSesion/>
      </header>
      <main className="contenido">
        <Routes>
          <Route path="/" element={<Navigate to="/jugadores" replace />} />
          <Route path="/jugadores" element={<Inicio />} />
          <Route path="*" element={<NoEncontrada />} />
        </Routes>
      </main>
    </>
  );
}
