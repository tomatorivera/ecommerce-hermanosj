import { Link } from "react-router-dom";
import { useGetAutenticado } from "../hooks/useGetAutenticado.js";
import { formatearFechaHora } from "../utils/fecha.utils.js";
import { formatearPrecio } from "../utils/precio.utils.js";
import "../css/perfil.css";

const MENSAJE_ERROR = "No pudimos cargar tus pedidos";

export default function MyOrdersPage() {
  const { data: pedidos, cargando, error } = useGetAutenticado("/pedidos/mios", MENSAJE_ERROR);

  return (
    <div className="app-contenido">
      <main>
        <h1>Mis pedidos</h1>

        {cargando && <p>Cargando tus pedidos...</p>}

        {error && (
          <p className="alert alert--error" role="alert">
            {error}
          </p>
        )}

        {pedidos && pedidos.length === 0 && (
          <section className="card pedidos-vacio">
            <h2>Todavía no hiciste ningún pedido</h2>
            <p>Cuando elijas tu primera pieza, la vas a encontrar acá.</p>
            <Link className="btn btn-primary" to="/productos">
              Ver productos
            </Link>
          </section>
        )}

        {pedidos && pedidos.length > 0 && (
          <ul className="pedidos-lista">
            {pedidos.map((pedido) => (
              <li key={pedido._id} className="card pedido">
                <header className="pedido-encabezado">
                  <h2>Pedido del {formatearFechaHora(pedido.createdAt)}</h2>
                </header>

                <ul className="pedido-items">
                  {pedido.items.map((item, indice) => (
                    <li key={`${item.producto}-${indice}`} className="pedido-item">
                      <span className="pedido-item-nombre">
                        {item.nombre}{" "}
                        <span className="pedido-item-cantidad">x {item.cantidad}</span>
                      </span>
                      <span>{formatearPrecio(item.precio * item.cantidad)}</span>
                    </li>
                  ))}
                </ul>

                <p className="pedido-total">
                  <span>Total</span>
                  <strong>{formatearPrecio(pedido.total)}</strong>
                </p>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
