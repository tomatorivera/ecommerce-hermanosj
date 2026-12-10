import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.js";
import { getAutenticado } from "../utils/api.utils.js";
import { mensajeDeError } from "../utils/errores.utils.js";

// Pide `ruta` a la API con el token de la sesión. Si la API responde 401 (token vencido o
// inválido) cierra la sesión y manda a /login. Devuelve { data, cargando, error }.
export function useGetAutenticado(ruta, mensajeError) {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelado = false;

    getAutenticado(ruta, token)
      .then((respuesta) => {
        if (cancelado) return;

        if (respuesta.status === 401) {
          logout();
          navigate("/login", { state: { from: { pathname: window.location.pathname } } });
          return;
        }

        if (!respuesta.ok) throw new Error(respuesta.data?.error ?? mensajeError);

        setData(respuesta.data);
      })
      .catch((err) => {
        if (!cancelado) setError(mensajeDeError(err));
      })
      .finally(() => {
        if (!cancelado) setCargando(false);
      });

    return () => {
      cancelado = true;
    };
  }, [ruta, token, logout, navigate, mensajeError]);

  return { data, cargando, error };
}
