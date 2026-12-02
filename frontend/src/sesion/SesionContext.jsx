import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { auth, proveedorGoogle } from "../firebase.js";

const SesionContext = createContext(null);

export function SesionProvider({ children }) {
  const [usuario, setUsuario] = useState(null);   // null = nadie ha entrado
  const [cargando, setCargando] = useState(true); // aún no sabemos si hay sesión

  useEffect(() => {
    // Firebase llama a esta función al entrar, al salir y al recargar.
    const dejarDeEscuchar = onAuthStateChanged(auth, (u) => {
      setUsuario(u);
      setCargando(false);
    });
    return dejarDeEscuchar; // limpieza: se ejecuta al desmontar
  }, []); // [] = suscribirse una sola vez

  const entrar = () => signInWithPopup(auth, proveedorGoogle);
  const salir = () => signOut(auth);

  return (
    <SesionContext.Provider value={{ usuario, cargando, entrar, salir }}>
      {children}
    </SesionContext.Provider>
  );
}

export function useSesion() {
  const valor = useContext(SesionContext);
  if (!valor) throw new Error("useSesion debe usarse dentro de <SesionProvider>");
  return valor;
}