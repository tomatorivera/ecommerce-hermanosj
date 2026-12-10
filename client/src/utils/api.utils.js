import { BACKEND_BASE_URL } from "../constants.js";

// GET autenticado a la API. Devuelve { status, data }; si hay un error de red, rechaza con TypeError
export async function getAutenticado(ruta, token) {
  const res = await fetch(`${BACKEND_BASE_URL}${ruta}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json().catch(() => null);

  return { ok: res.ok, status: res.status, data };
}
