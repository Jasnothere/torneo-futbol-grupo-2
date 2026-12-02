import { useState } from "react";
import { useSesion } from "../sesion/SesionContext.jsx";

export default function BotonSesion() {
  const { usuario, cargando, entrar, salir } = useSesion();
  const [error, setError] = useState("");

  async function manejarEntrar() {
    setError("");
    try {
      await entrar();
    } catch (e) {
      // Cerrar la ventanita no es un error real
      if (e.code !== "auth/popup-closed-by-user") setError("No se pudo iniciar sesión");
    }
  }

  if (cargando) return <span>…</span>;

  if (usuario) {
    return (
      <div className="sesion">
        <span>{usuario.displayName}</span>
        <button onClick={salir}>Salir</button>
      </div>
    );
  }

  return (
    <div className="sesion">
      <button onClick={manejarEntrar}>Entrar con Google</button>
      {error && <span className="error">{error}</span>}
    </div>
  );
}