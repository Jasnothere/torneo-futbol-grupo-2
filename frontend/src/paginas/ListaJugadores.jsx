// Requisito 1: lista pública de jugadores. Búsqueda, filtro y paginación
// los resuelve la API; aquí solo armamos la URL y mostramos el resultado.
// Los criterios viven en la URL (?search=&equipo=&page=), así F5 los conserva.
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { pedir } from "../api";
import { Cargando, MensajeError } from "../componentes/Estado.jsx";
import { useSesion } from "../sesion/SesionContext.jsx";

const POSICIONES = {
  portero: "Portero",
  defensa: "Defensa",
  medio: "Medio",
  delantero: "Delantero",
};

export default function ListaJugadores() {
  const { usuario } = useSesion();
  const [parametros, setParametros] = useSearchParams();
  const busqueda = parametros.get("search") ?? "";
  const equipo = parametros.get("equipo") ?? "";
  const pagina = Number(parametros.get("page") ?? 1);

  const [texto, setTexto] = useState(busqueda); // lo que se escribe, antes de buscar
  const [equipos, setEquipos] = useState([]);
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [intento, setIntento] = useState(0); // cambia al pulsar "Reintentar"

  // Equipos para el filtro (se cargan una vez).
  useEffect(() => {
    pedir("/equipos/")
      .then((r) => setEquipos(r.results))
      .catch(() => setEquipos([]));
  }, []);

  // Jugadores: se piden de nuevo cada vez que cambian los criterios.
  useEffect(() => {
    let vigente = true; // evita mostrar una respuesta vieja si llega tarde
    const consulta = new URLSearchParams({ page: String(pagina) });
    if (busqueda) consulta.set("search", busqueda);
    if (equipo) consulta.set("equipo", equipo);

    setCargando(true);
    setError(null);
    pedir(`/jugadores/?${consulta}`)
      .then((r) => vigente && setDatos(r))
      .catch((e) => vigente && setError(e))
      .finally(() => vigente && setCargando(false));
    return () => {
      vigente = false;
    };
  }, [busqueda, equipo, pagina, intento]);

  function cambiar(nuevos) {
    const siguiente = new URLSearchParams(parametros);
    for (const [clave, valor] of Object.entries(nuevos)) {
      if (valor) siguiente.set(clave, valor);
      else siguiente.delete(clave);
    }
    setParametros(siguiente);
  }

  function buscar(evento) {
    evento.preventDefault();
    cambiar({ search: texto.trim(), page: "" }); // nueva búsqueda: vuelve a la página 1
  }

  const totalPaginas = datos ? Math.max(1, Math.ceil(datos.count / 10)) : 1;

  return (
    <section>
      <div className="encabezado">
        <h1>Jugadores</h1>
        {usuario && <Link to="/jugadores/nuevo">+ Nuevo jugador</Link>}
      </div>

      <form className="filtros" onSubmit={buscar}>
        <input
          type="search"
          placeholder="Buscar por nombre…"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          aria-label="Buscar por nombre"
        />
        <button type="submit">Buscar</button>
        <select
          value={equipo}
          onChange={(e) => cambiar({ equipo: e.target.value, page: "" })}
          aria-label="Filtrar por equipo"
        >
          <option value="">Todos los equipos</option>
          {equipos.map((eq) => (
            <option key={eq.id} value={eq.id}>
              {eq.nombre}
            </option>
          ))}
        </select>
      </form>

      {cargando && <Cargando texto="Cargando jugadores…" />}
      {error && (
        <MensajeError
          error={error}
          alReintentar={() => setIntento((n) => n + 1)}
        />
      )}

      {!cargando && !error && datos && (
        <>
          {datos.results.length === 0 ? (
            <p>No hay jugadores que coincidan con la búsqueda.</p>
          ) : (
            <table className="tabla">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Nombre</th>
                  <th>Posición</th>
                  <th>Equipo</th>
                </tr>
              </thead>
              <tbody>
                {datos.results.map((j) => (
                  <tr key={j.id}>
                    <td>{j.numero}</td>
                    <td>
                      <Link to={`/jugadores/${j.id}`}>{j.nombre}</Link>
                    </td>
                    <td>{POSICIONES[j.posicion] ?? j.posicion}</td>
                    <td>{j.equipo_nombre}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <nav className="paginacion">
            <button
              disabled={!datos.previous}
              onClick={() => cambiar({ page: String(pagina - 1) })}
            >
              ← Anterior
            </button>
            <span>
              Página {pagina} de {totalPaginas} · {datos.count} jugadores
            </span>
            <button
              disabled={!datos.next}
              onClick={() => cambiar({ page: String(pagina + 1) })}
            >
              Siguiente →
            </button>
          </nav>
        </>
      )}
    </section>
  );
}
