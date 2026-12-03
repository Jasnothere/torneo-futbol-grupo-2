// Requisito 7: formulario para crear y editar jugadores.
// Cuando la API responde 400, cada mensaje aparece junto a su campo.
// Una sola página sirve para las dos rutas:
//   /jugadores/nuevo        -> no hay :id  -> POST  /api/jugadores/
//   /jugadores/:id/editar   -> sí hay :id  -> PATCH /api/jugadores/:id/
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { pedir } from "../api";
import { Cargando, MensajeError } from "../componentes/Estado.jsx";

const VACIO = { nombre: "", numero: "", posicion: "", equipo: "" };

const POSICIONES = [
  ["portero", "Portero"],
  ["defensa", "Defensa"],
  ["medio", "Medio"],
  ["delantero", "Delantero"],
];

export default function FormularioJugador() {
  const { id } = useParams();
  const editando = Boolean(id);
  const navegar = useNavigate();

  const [valores, setValores] = useState(VACIO);
  const [equipos, setEquipos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState(null); // no se pudo cargar
  const [errores, setErrores] = useState({}); // 400: { campo: ["mensaje"] }
  const [errorGeneral, setErrorGeneral] = useState(""); // 401, 403, red...
  const [guardando, setGuardando] = useState(false);
  const [intento, setIntento] = useState(0);

  // Cargar los equipos (para el select) y, si editamos, el jugador.
  useEffect(() => {
    let vigente = true;
    setCargando(true);
    setErrorCarga(null);
    Promise.all([
      pedir("/equipos/"),
      editando ? pedir(`/jugadores/${id}/`) : Promise.resolve(null),
    ])
      .then(([respEquipos, jugador]) => {
        if (!vigente) return;
        setEquipos(respEquipos.results);
        if (jugador) {
          setValores({
            nombre: jugador.nombre,
            numero: String(jugador.numero),
            posicion: jugador.posicion,
            equipo: String(jugador.equipo),
          });
        }
      })
      .catch((e) => vigente && setErrorCarga(e))
      .finally(() => vigente && setCargando(false));
    return () => {
      vigente = false;
    };
  }, [id, editando, intento]);

  // Un solo manejador para todos los campos: usa el atributo name del input.
  function cambiar(evento) {
    const { name, value } = evento.target;
    setValores((anteriores) => ({ ...anteriores, [name]: value })); // copia, no mutar
  }

  async function guardar(evento) {
    evento.preventDefault(); // que el navegador no recargue la página
    setErrores({});
    setErrorGeneral("");
    setGuardando(true);

    // Los inputs siempre dan texto: la API espera números en numero y equipo.
    const datos = {
      nombre: valores.nombre.trim(),
      numero: valores.numero === "" ? null : Number(valores.numero),
      posicion: valores.posicion,
      equipo: valores.equipo === "" ? null : Number(valores.equipo),
    };

    try {
      const jugador = editando
        ? await pedir(`/jugadores/${id}/`, { metodo: "PATCH", datos })
        : await pedir("/jugadores/", { metodo: "POST", datos });
      navegar(`/jugadores/${jugador.id}`); // 201 o 200: vamos al detalle
    } catch (e) {
      if (e.estado === 400) {
        setErrores(e.datos ?? {});
        // Errores que no son de un campo concreto
        const generales = e.datos?.non_field_errors ?? e.datos?.detail;
        if (generales) setErrorGeneral([].concat(generales).join(" "));
      } else if (e.estado === 401) {
        setErrorGeneral("Tu sesión venció. Sal y vuelve a entrar.");
      } else if (e.estado === 403) {
        setErrorGeneral("No puedes editar este jugador: no lo creaste tú.");
      } else {
        setErrorGeneral(e.message);
      }
    } finally {
      setGuardando(false);
    }
  }

  if (cargando) return <Cargando texto="Cargando formulario…" />;
  if (errorCarga?.estado === 404) return <p>Ese jugador no existe.</p>;
  if (errorCarga) {
    return <MensajeError error={errorCarga} alReintentar={() => setIntento((n) => n + 1)} />;
  }

  return (
    <form className="formulario" onSubmit={guardar} noValidate>
      <h1>{editando ? "Editar jugador" : "Nuevo jugador"}</h1>

      <label>
        Nombre
        <input name="nombre" value={valores.nombre} onChange={cambiar} />
      </label>
      <ErrorCampo mensajes={errores.nombre} />

      <label>
        Número de camiseta
        <input name="numero" type="number" value={valores.numero} onChange={cambiar} />
      </label>
      <ErrorCampo mensajes={errores.numero} />

      <label>
        Posición
        <select name="posicion" value={valores.posicion} onChange={cambiar}>
          <option value="">Elige una posición</option>
          {POSICIONES.map(([valor, texto]) => (
            <option key={valor} value={valor}>{texto}</option>
          ))}
        </select>
      </label>
      <ErrorCampo mensajes={errores.posicion} />

      <label>
        Equipo
        <select name="equipo" value={valores.equipo} onChange={cambiar}>
          <option value="">Elige un equipo</option>
          {equipos.map((eq) => (
            <option key={eq.id} value={eq.id}>{eq.nombre}</option>
          ))}
        </select>
      </label>
      <ErrorCampo mensajes={errores.equipo} />

      {errorGeneral && <p className="error" role="alert">{errorGeneral}</p>}

      <div className="acciones">
        <button type="submit" disabled={guardando}>
          {guardando ? "Guardando…" : "Guardar"}
        </button>
        <Link to={editando ? `/jugadores/${id}` : "/jugadores"}>Cancelar</Link>
      </div>
    </form>
  );
}

// DRF manda cada error como lista: { "numero": ["mensaje 1", "mensaje 2"] }
function ErrorCampo({ mensajes }) {
  if (!mensajes) return null;
  return <p className="error campo-error">{[].concat(mensajes).join(" ")}</p>;
}
