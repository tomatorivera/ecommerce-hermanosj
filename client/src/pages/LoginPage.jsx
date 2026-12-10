import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { BACKEND_BASE_URL } from "../constants.js";
import { useAuth } from "../context/AuthContext.js";

import "../css/auth.css";

const INITIAL_FORM = { email: "", password: "" };

// Cuenta de prueba para quien evalúa el proyecto (no tiene datos reales)
const USUARIO_PRUEBA = { email: "prueba@hermanosjota.com", password: "prueba123" };

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // Si ProtectedRoute nos mandó acá, después del login volvemos a esa página
  const destino = location.state?.from?.pathname ?? "/";

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const usarUsuarioPrueba = () => {
    setForm(USUARIO_PRUEBA);
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch(`${BACKEND_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "No se pudo iniciar sesión");
        return;
      }

      login(data.token, data.usuario);
      navigate(destino, { replace: true });
    } catch {
      setError("No se pudo conectar con el servidor");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="card auth-card">
        <h1>Ingresar</h1>
        <p>Entrá a tu cuenta de Hermanos Jota.</p>

        <form className="form" onSubmit={handleSubmit}>
          <label htmlFor="email">Correo electrónico:</label>
          <input
            type="email"
            id="email"
            name="email"
            placeholder="tu@email.com"
            value={form.email}
            onChange={handleChange}
            autoComplete="email"
            required
          />

          <label htmlFor="password">Contraseña:</label>
          <input
            type="password"
            id="password"
            name="password"
            placeholder="Tu contraseña"
            value={form.password}
            onChange={handleChange}
            autoComplete="current-password"
            required
          />

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Ingresando..." : "Ingresar"}
          </button>

          {error && (
            <p className="alert alert--error" role="alert">
              {error}
            </p>
          )}
        </form>

        <aside className="auth-prueba" aria-label="Cuenta de prueba">
          <p>
            <strong>¿Querés probar la tienda?</strong> Usá la cuenta de prueba:
          </p>
          <dl>
            <div>
              <dt>Email</dt>
              <dd>{USUARIO_PRUEBA.email}</dd>
            </div>
            <div>
              <dt>Contraseña</dt>
              <dd>{USUARIO_PRUEBA.password}</dd>
            </div>
          </dl>
          <button type="button" className="btn btn-outline" onClick={usarUsuarioPrueba}>
            Completar con la cuenta de prueba
          </button>
        </aside>

        <p className="auth-link">
          ¿Todavía no tenés cuenta? <Link to="/registro">Creá una</Link>
        </p>
      </section>
    </main>
  );
}
