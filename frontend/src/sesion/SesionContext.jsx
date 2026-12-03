import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { auth, proveedorGoogle } from "../firebase.js";
import { pedir } from "../api.js";

const SesionContext = createContext(null);

export function SesionProvider({ children }) {
  const [usuario, setUsuario] = useState(null);   // usuario de Firebase (nombre, foto)
  const [yo, setYo] = useState(null);             // usuario de Django: { id, nombre, correo }
  const [cargando, setCargando] = useState(true); // aún no sabemos si hay sesión

  useEffect(() => {
    // Firebase llama a esta función al entrar, al salir y al recargar.
    const dejarDeEscuchar = onAuthStateChanged(auth, (u) => {
      setUsuario(u);
      setCargando(false);
      if (u) {
        // creado_por en la API es el id del usuario de DJANGO, no el uid de
        // Firebase. GET /api/yo/ nos dice cuál es nuestro id en Django.
        pedir("/yo/").then(setYo).catch(() => setYo(null));
      } else {
        setYo(null);
      }
    });
    return dejarDeEscuchar; // limpieza: se ejecuta al desmontar
  }, []); // [] = suscribirse una sola vez

  const entrar = () => signInWithPopup(auth, proveedorGoogle);
  const salir = () => signOut(auth);

  return (
    <SesionContext.Provider value={{ usuario, yo, cargando, entrar, salir }}>
      {children}
    </SesionContext.Provider>
  );
}

export function useSesion() {
  const valor = useContext(SesionContext);
  if (!valor) throw new Error("useSesion debe usarse dentro de <SesionProvider>");
  return valor;
}
