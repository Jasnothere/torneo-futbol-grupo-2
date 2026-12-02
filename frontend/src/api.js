// Único lugar que habla con la API de Django.
// Si hay sesión, agrega "Authorization: Bearer <token>". El token lo da
// Firebase en cada petición (getIdToken lo renueva solo cuando vence),
// así que nunca lo guardamos nosotros en localStorage.
import { auth } from "./firebase";

const API_URL = import.meta.env.VITE_API_URL; // termina en /api

export class ErrorApi extends Error {
  constructor(estado, datos) {
    super(datos?.detail ?? `Error ${estado}`);
    this.estado = estado; // 400, 401, 403, 404...
    this.datos = datos; // en un 400: { campo: ["mensaje"] }
  }
}

export async function pedir(ruta, { metodo = "GET", datos } = {}) {
  const encabezados = { Accept: "application/json" };
  if (datos !== undefined) encabezados["Content-Type"] = "application/json";

  const usuario = auth.currentUser;
  if (usuario) encabezados.Authorization = `Bearer ${await usuario.getIdToken()}`;

  let respuesta;
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, {
      method: metodo,
      headers: encabezados,
      body: datos !== undefined ? JSON.stringify(datos) : undefined,
    });
  } catch {
    throw new ErrorApi(0, { detail: "No se pudo conectar con la API. Intenta de nuevo." });
  }

  if (respuesta.status === 204) return null;
  const cuerpo = await respuesta.json().catch(() => null);
  if (!respuesta.ok) throw new ErrorApi(respuesta.status, cuerpo);
  return cuerpo;
}
