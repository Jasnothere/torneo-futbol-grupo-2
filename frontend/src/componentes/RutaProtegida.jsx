// Requisito 6: crear y editar son rutas protegidas.
// Envuelve otras rutas: si hay sesión las deja pasar (<Outlet />);
// si no, manda a /login recordando a dónde ibas.
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSesion } from "../sesion/SesionContext.jsx";

export default function RutaProtegida() {
  const { usuario, cargando } = useSesion();
  const ubicacion = useLocation(); // la ruta a la que intentabas entrar

  // Requisito 10: al recargar (F5), Firebase tarda un instante en decir
  // si hay sesión. Si redirigiéramos ya, te sacaría aunque sí estés dentro.
  if (cargando) return <p className="aviso">Verificando sesión…</p>;

  if (!usuario) {
    // replace: /login reemplaza esta entrada del historial, así el botón
    // "atrás" no te devuelve a una ruta que te vuelve a expulsar.
    return <Navigate to="/login" replace state={{ desde: ubicacion }} />;
  }

  return <Outlet />; // aquí se dibuja la ruta hija (el formulario)
}
