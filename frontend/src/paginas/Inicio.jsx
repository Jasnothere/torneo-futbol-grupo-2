// Página provisional: comprueba que el frontend llega a la API (CORS y URL).
// Se reemplaza por la lista de jugadores.
import { useEffect, useState } from "react";
import { pedir } from "../api";

export default function Inicio() {
  const [estado, setEstado] = useState({ cargando: true, error: null, total: null });

  useEffect(() => {
    pedir("/equipos/")
      .then((datos) => setEstado({ cargando: false, error: null, total: datos.count }))
      .catch((error) => setEstado({ cargando: false, error: error.message, total: null }));
  }, []);

  if (estado.cargando) return <p>Conectando con la API… (Render puede tardar cerca de un minuto en despertar)</p>;
  if (estado.error) return <p className="error">{estado.error}</p>;
  return <p>API conectada: hay {estado.total} equipos registrados.</p>;
}
