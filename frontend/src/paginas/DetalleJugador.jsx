// Requisito 2: detalle de un jugador en una ruta con parámetro (/jugadores/:id).
// Muestra quién lo creó. Requisito 8: Editar y Borrar solo se ofrecen si
// tú lo creaste; si la API igual responde 401 o 403, se muestra un mensaje claro.
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { pedir } from "../api";
import { Cargando, MensajeError } from "../componentes/Estado.jsx";
import { useSesion } from "../sesion/SesionContext.jsx";

const POSICIONES = {
  portero: "Portero",
  defensa: "Defensa",
  medio: "Medio",
  delantero: "Delantero",
};

export default function DetalleJugador() {
  const { id } = useParams(); // el :id de la ruta
  const [jugador, setJugador] = useState(null);
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [intento, setIntento] = useState(0);
  const { yo } = useSesion();
  const navegar = useNavigate();
  const [borrando, setBorrando] = useState(false);
  const [errorAccion, setErrorAccion] = useState(""); // 401/403 al borrar

  useEffect(() => {
    let vigente = true;
    setCargando(true);
    setError(null);
    pedir(`/jugadores/${id}/`)
      .then((r) => vigente && setJugador(r))
      .catch((e) => vigente && setError(e))
      .finally(() => vigente && setCargando(false));
    return () => {
      vigente = false;
    };
  }, [id, intento]);

  async function borrar() {
    if (!window.confirm(`¿Borrar a ${jugador.nombre}? No se puede deshacer.`)) return;
    setErrorAccion("");
    setBorrando(true);
    try {
      await pedir(`/jugadores/${id}/`, { metodo: "DELETE" }); // 204: sin cuerpo
      navegar("/jugadores");
    } catch (e) {
      if (e.estado === 401) setErrorAccion("Tu sesión venció. Sal y vuelve a entrar.");
      else if (e.estado === 403) setErrorAccion("Este jugador no es tuyo: la API respondió 403.");
      else setErrorAccion(e.message);
      setBorrando(false);
    }
  }

  if (cargando) return <Cargando texto="Cargando jugador…" />;
  if (error?.estado === 404) {
    return (
      <>
        <h1>Jugador no encontrado</h1>
        <Link to="/jugadores">← Volver a la lista</Link>
      </>
    );
  }
  if (error) return <MensajeError error={error} alReintentar={() => setIntento((n) => n + 1)} />;

  return (
    <article className="ficha">
      <Link to="/jugadores">← Volver a la lista</Link>
      <h1>
        {jugador.nombre} <span className="dorsal">#{jugador.numero}</span>
      </h1>
      <dl>
        <dt>Posición</dt>
        <dd>{POSICIONES[jugador.posicion] ?? jugador.posicion}</dd>
        <dt>Equipo</dt>
        <dd>{jugador.equipo_nombre}</dd>
        <dt>Creado por</dt>
        <dd>{jugador.creado_por_nombre ?? "Desconocido"}</dd>
      </dl>

      {/* Solo para quien lo creó. Es comodidad: la API igual responde 403 a otros. */}
      {yo && jugador.creado_por === yo.id && (
        <div className="acciones">
          <Link to={`/jugadores/${id}/editar`}>Editar</Link>
          <button onClick={borrar} disabled={borrando}>
            {borrando ? "Borrando…" : "Borrar"}
          </button>
        </div>
      )}
      {errorAccion && <p className="error" role="alert">{errorAccion}</p>}
    </article>
  );
}
