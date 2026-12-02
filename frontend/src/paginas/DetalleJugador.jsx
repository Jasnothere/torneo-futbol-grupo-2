// Requisito 2: detalle de un jugador en una ruta con parámetro (/jugadores/:id).
// Muestra quién lo creó. Los botones de editar y borrar se agregan después,
// solo para el creador (requisito 8).
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { pedir } from "../api";
import { Cargando, MensajeError } from "../componentes/Estado.jsx";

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
    </article>
  );
}
