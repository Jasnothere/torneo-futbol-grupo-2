// Página /login. Al entrar con Google te devuelve a la página a la que ibas.
import { useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useSesion } from "../sesion/SesionContext.jsx";

export default function Login() {
  const { usuario, cargando, entrar } = useSesion();
  const ubicacion = useLocation();
  const [error, setError] = useState("");

  // RutaProtegida guardó en state.desde a dónde ibas. Si llegaste
  // directo a /login, no hay state y vamos a la lista.
  const desde = ubicacion.state?.desde;
  const destino = desde ? desde.pathname + desde.search : "/jugadores";

  if (cargando) return <p className="aviso">Verificando sesión…</p>;

  // Cuando entras, el Context cambia `usuario`, esta página se vuelve a
  // dibujar y este Navigate te lleva al destino. No hace falta más código.
  if (usuario) return <Navigate to={destino} replace />;

  async function manejarEntrar() {
    setError("");
    try {
      await entrar();
    } catch (e) {
      if (e.code !== "auth/popup-closed-by-user") setError("No se pudo iniciar sesión. Intenta de nuevo.");
    }
  }

  return (
    <section className="ficha">
      <h1>Inicia sesión</h1>
      <p>Necesitas entrar con tu cuenta de Google para continuar.</p>
      <button onClick={manejarEntrar}>Entrar con Google</button>
      {error && <p className="error">{error}</p>}
    </section>
  );
}
