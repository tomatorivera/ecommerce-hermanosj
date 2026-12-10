import { BACKEND_BASE_URL } from "../constants.js";

// Request autenticado a la API (con body JSON opcional). Devuelve { ok, status, data };
// si hay un error de red, rechaza con TypeError
export async function requestAutenticado(metodo, ruta, token, body) {
  const headers = { Authorization: `Bearer ${token}` };
  if (body !== undefined) headers["Content-Type"] = "application/json";

  const res = await fetch(`${BACKEND_BASE_URL}${ruta}`, {
    method: metodo,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => null);

  return { ok: res.ok, status: res.status, data };
}

export const getAutenticado = (ruta, token) => requestAutenticado("GET", ruta, token);
