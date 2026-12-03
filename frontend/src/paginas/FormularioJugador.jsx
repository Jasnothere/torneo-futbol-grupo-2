// Formulario para crear y editar jugadores (requisito 7).
// Por ahora es un marcador: el formulario real va en el paso 5.
import { useParams } from "react-router-dom";

export default function FormularioJugador() {
  const { id } = useParams(); // existe en /jugadores/:id/editar, no en /nuevo
  return (
    <section>
      <h1>{id ? `Editar jugador ${id}` : "Nuevo jugador"}</h1>
      <p className="aviso">Formulario en construcción.</p>
    </section>
  );
}
