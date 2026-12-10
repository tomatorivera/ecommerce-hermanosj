import { useState } from "react";
import { AuthContext } from "./AuthContext.js";

const CLAVE_TOKEN = "token";
const CLAVE_USUARIO = "usuario";

// Lee la sesión guardada; si el dato está corrupto, se ignora
const leerUsuarioGuardado = () => {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_USUARIO));
  } catch {
    return null;
  }
};

export default function AuthProvider({ children }) {
  // Estado inicial perezoso: la sesión se restaura en el primer render, sin parpadeo
  const [token, setToken] = useState(() => localStorage.getItem(CLAVE_TOKEN));
  const [usuario, setUsuario] = useState(leerUsuarioGuardado);

  const login = (nuevoToken, nuevoUsuario) => {
    localStorage.setItem(CLAVE_TOKEN, nuevoToken);
    localStorage.setItem(CLAVE_USUARIO, JSON.stringify(nuevoUsuario));
    setToken(nuevoToken);
    setUsuario(nuevoUsuario);
  };

  const logout = () => {
    localStorage.removeItem(CLAVE_TOKEN);
    localStorage.removeItem(CLAVE_USUARIO);
    setToken(null);
    setUsuario(null);
  };

  const valor = { usuario, token, estaLogueado: Boolean(token && usuario), login, logout };

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}
