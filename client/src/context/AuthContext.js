import { createContext, useContext } from "react";

// El contexto y el hook viven acá; el componente AuthProvider está en AuthProvider.jsx
export const AuthContext = createContext(null);

// Devuelve { usuario, token, estaLogueado, login(token, usuario), logout }
export function useAuth() {
  const contexto = useContext(AuthContext);

  if (!contexto) throw new Error("useAuth debe usarse dentro de un AuthProvider");

  return contexto;
}
