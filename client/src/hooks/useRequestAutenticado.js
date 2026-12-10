import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.js";
import { requestAutenticado } from "../utils/api.utils.js";

// Devuelve enviar(metodo, ruta, body, mensajeError) para POST/PUT/DELETE con el token de la sesión.
// Resuelve con los datos de la respuesta; si falla, lanza un Error con el mensaje de la API.
// Ante un 401 (token vencido o inválido) cierra la sesión y manda a /login.
export function useRequestAutenticado() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  return async (metodo, ruta, body, mensajeError) => {
    const respuesta = await requestAutenticado(metodo, ruta, token, body);

    if (respuesta.status === 401) {
      logout();
      navigate("/login", { state: { from: { pathname: window.location.pathname } } });
      throw new Error("Tu sesión venció. Iniciá sesión de nuevo");
    }

    if (!respuesta.ok) throw new Error(respuesta.data?.error ?? mensajeError);

    return respuesta.data;
  };
}
