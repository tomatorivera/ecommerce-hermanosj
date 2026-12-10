import { Link } from "react-router-dom";
import { useGetAutenticado } from "../hooks/useGetAutenticado.js";
import { formatearFecha } from "../utils/fecha.utils.js";
import "../css/perfil.css";

const MENSAJE_ERROR = "No pudimos cargar tu perfil";

export default function ProfilePage() {
  const { data: perfil, cargando, error } = useGetAutenticado("/usuarios/perfil", MENSAJE_ERROR);

  return (
    <div className="app-contenido">
      <main>
        <h1>Mi perfil</h1>

        {cargando && <p>Cargando tu perfil...</p>}

        {error && (
          <p className="alert alert--error" role="alert">
            {error}
          </p>
        )}

        {perfil && (
          <section className="card perfil-card">
            <dl className="perfil-datos">
              <div>
                <dt>Nombre</dt>
                <dd>{perfil.nombre}</dd>
              </div>
              <div>
                <dt>Correo electrónico</dt>
                <dd>{perfil.email}</dd>
              </div>
              <div>
                <dt>Con nosotros desde</dt>
                <dd>{formatearFecha(perfil.createdAt)}</dd>
              </div>
            </dl>

            <Link className="btn btn-outline" to="/mis-pedidos">
              Ver mis pedidos
            </Link>
          </section>
        )}
      </main>
    </div>
  );
}
