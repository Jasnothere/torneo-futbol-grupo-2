// Requisito 3 (variante B): partidos de un equipo, con un formulario corto
// para registrar el resultado de cada partido programado.
//   GET  /api/equipos/{id}/partidos/                 (acción GET)
//   POST /api/partidos/{id}/registrar-resultado/     (acción POST)
// El equipo elegido vive en la URL (/partidos?equipo=3), así F5 lo conserva.
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { pedir } from "../api";
import { Cargando, MensajeError } from "../componentes/Estado.jsx";
import { useSesion } from "../sesion/SesionContext.jsx";

export default function PartidosEquipo() {
  const [parametros, setParametros] = useSearchParams();
  const equipoId = parametros.get("equipo") ?? "";

  const [equipos, setEquipos] = useState([]);
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [intento, setIntento] = useState(0);

  // Equipos para el selector (una vez). Si no hay equipo en la URL, usa el primero.
  useEffect(() => {
    pedir("/equipos/")
      .then((r) => {
        setEquipos(r.results);
        if (!equipoId && r.results.length > 0) {
          setParametros({ equipo: String(r.results[0].id) }, { replace: true });
        }
      })
      .catch((e) => setError(e));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Partidos del equipo elegido (la acción GET).
  useEffect(() => {
    if (!equipoId) return;
    let vigente = true;
    setCargando(true);
    setError(null);
    pedir(`/equipos/${equipoId}/partidos/`)
      .then((r) => vigente && setDatos(r))
      .catch((e) => vigente && setError(e))
      .finally(() => vigente && setCargando(false));
    return () => {
      vigente = false;
    };
  }, [equipoId, intento]);

  // Cuando una fila registra el resultado, reemplazamos ese partido en la lista
  // (sin mutar: map crea un arreglo nuevo).
  function actualizarPartido(partidoNuevo) {
    setDatos((anterior) => ({
      ...anterior,
      results: anterior.results.map((p) => (p.id === partidoNuevo.id ? partidoNuevo : p)),
    }));
  }

  return (
    <section>
      <div className="encabezado">
        <h1>Partidos</h1>
        <select
          value={equipoId}
          onChange={(e) => setParametros({ equipo: e.target.value })}
          aria-label="Elegir equipo"
        >
          {equipos.map((eq) => (
            <option key={eq.id} value={eq.id}>{eq.nombre}</option>
          ))}
        </select>
      </div>

      {cargando && <Cargando texto="Cargando partidos…" />}
      {error && <MensajeError error={error} alReintentar={() => setIntento((n) => n + 1)} />}

      {!cargando && !error && datos && (
        datos.results.length === 0 ? (
          <p>Este equipo no tiene partidos.</p>
        ) : (
          <table className="tabla">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Partido</th>
                <th>Estadio</th>
                <th>Resultado</th>
              </tr>
            </thead>
            <tbody>
              {datos.results.map((p) => (
                <FilaPartido key={p.id} partido={p} alRegistrar={actualizarPartido} />
              ))}
            </tbody>
          </table>
        )
      )}
    </section>
  );
}

// Cada fila tiene su propio estado (goles escritos, errores, guardando).
function FilaPartido({ partido, alRegistrar }) {
  const { yo } = useSesion();
  const [goles, setGoles] = useState({ goles_local: "", goles_visitante: "" });
  const [errores, setErrores] = useState({});
  const [guardando, setGuardando] = useState(false);

  const fecha = new Date(partido.fecha).toLocaleString("es-CO", {
    dateStyle: "medium",
    timeStyle: "short",
  });
  // Requisito 8: la acción POST solo se ofrece en partidos que tú creaste.
  const esMio = yo && partido.creado_por === yo.id;

  function cambiar(e) {
    setGoles((g) => ({ ...g, [e.target.name]: e.target.value }));
  }

  async function registrar(e) {
    e.preventDefault();
    setErrores({});
    setGuardando(true);
    try {
      const actualizado = await pedir(`/partidos/${partido.id}/registrar-resultado/`, {
        metodo: "POST",
        datos: {
          goles_local: goles.goles_local === "" ? null : Number(goles.goles_local),
          goles_visitante: goles.goles_visitante === "" ? null : Number(goles.goles_visitante),
        },
      });
      alRegistrar(actualizado); // 200: la fila pasa a mostrar el marcador
    } catch (err) {
      if (err.estado === 400) setErrores(err.datos ?? {});
      else if (err.estado === 401) setErrores({ general: "Tu sesión venció. Sal y vuelve a entrar." });
      else if (err.estado === 403) setErrores({ general: "Este partido no es tuyo: la API respondió 403." });
      else setErrores({ general: err.message });
    } finally {
      setGuardando(false);
    }
  }

  // non_field_errors: p. ej. "Este partido ya tiene un resultado registrado."
  const general = errores.general ?? errores.non_field_errors ?? errores.detail;

  return (
    <tr>
      <td>{fecha}</td>
      <td>{partido.local_nombre} vs {partido.visitante_nombre}</td>
      <td>{partido.estadio}</td>
      <td>
        {partido.estado === "jugado" ? (
          <strong>{partido.goles_local} - {partido.goles_visitante}</strong>
        ) : esMio ? (
          <form className="resultado" onSubmit={registrar} noValidate>
            <input name="goles_local" type="number" min="0" value={goles.goles_local}
              onChange={cambiar} aria-label="Goles local" />
            <span>-</span>
            <input name="goles_visitante" type="number" min="0" value={goles.goles_visitante}
              onChange={cambiar} aria-label="Goles visitante" />
            <button type="submit" disabled={guardando}>
              {guardando ? "Guardando…" : "Registrar"}
            </button>
            {(errores.goles_local || errores.goles_visitante) && (
              <p className="error campo-error">
                {[].concat(errores.goles_local ?? [], errores.goles_visitante ?? []).join(" ")}
              </p>
            )}
            {general && <p className="error campo-error">{[].concat(general).join(" ")}</p>}
          </form>
        ) : (
          <span className="aviso">Programado</span>
        )}
      </td>
    </tr>
  );
}
