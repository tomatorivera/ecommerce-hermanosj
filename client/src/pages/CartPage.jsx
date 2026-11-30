import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BACKEND_BASE_URL } from "../constants.js";
import { CartContext } from "../context/CartContext";
import { mensajeDeError } from "../utils/errores.utils.js";
import { formatearPrecio } from "../utils/precio.utils.js";
import "../css/carrito.css";

function CartPage() {
  const { cartItems, updateQuantity, removeItemFromCart, clearCart } = useContext(CartContext);
  const navigate = useNavigate();
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);
  const [pedidoCreado, setPedidoCreado] = useState(null);

  const total = cartItems.reduce((suma, item) => suma + item.precio * item.quantity, 0);

  const finalizarCompra = async () => {
    // Sin token no hay sesión iniciada: se manda a /login.
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    setError(null);
    setEnviando(true);

    try {
      const response = await fetch(`${BACKEND_BASE_URL}/pedidos`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          items: cartItems.map((item) => ({
            productoId: item._id,
            cantidad: item.quantity,
          })),
        }),
      });

      const data = await response.json().catch(() => null);

      // Token vencido o inválido: se pide iniciar sesión de nuevo.
      if (response.status === 401) {
        navigate("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(data?.error ?? "No se pudo finalizar la compra");
      }

      clearCart();
      setPedidoCreado(data ?? {});
    } catch (err) {
      setError(mensajeDeError(err));
    } finally {
      setEnviando(false);
    }
  };

  if (pedidoCreado) {
    return (
      <div className="app-contenido">
        <main>
          <section className="card carrito-vacio" role="status">
            <h1>Pedido confirmado</h1>
            <p>Gracias por tu compra. Tu pedido quedó registrado correctamente.</p>
            {pedidoCreado.total != null && (
              <p className="carrito-total-monto">{formatearPrecio(pedidoCreado.total)}</p>
            )}
            <Link className="btn btn-primary" to="/productos">
              Seguir comprando
            </Link>
          </section>
        </main>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="app-contenido">
        <main>
          <section className="card carrito-vacio">
            <h1>Tu carrito está vacío</h1>
            <p>Cada pieza encuentra su lugar. Mirá el catálogo y elegí la que va con vos.</p>
            <Link className="btn btn-primary" to="/productos">
              Ver productos
            </Link>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="app-contenido">
      <main>
        <h1>Tu carrito</h1>

        {error && (
          <p className="alert alert--error carrito-alerta" role="alert">
            {error}
          </p>
        )}

        <ul className="carrito-lista">
          {cartItems.map((item) => (
            <li key={item._id} className="carrito-item">
              <img
                className="carrito-item-imagen"
                src={item.imagenUrl}
                alt={`Imagen de ${item.nombre}`}
              />

              <div className="carrito-item-info">
                <Link
                  className="carrito-item-nombre"
                  to={`/productos/${encodeURIComponent(item._id)}`}
                >
                  {item.nombre}
                </Link>
                <p className="carrito-item-precio">{formatearPrecio(item.precio)} c/u</p>

                <div className="carrito-item-acciones">
                  <div className="carrito-cantidad">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item._id, item.quantity - 1)}
                      aria-label={
                        item.quantity === 1
                          ? `Quitar ${item.nombre} del carrito`
                          : `Quitar una unidad de ${item.nombre}`
                      }
                    >
                      −
                    </button>
                    <span aria-live="polite">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item._id, item.quantity + 1)}
                      aria-label={`Agregar una unidad de ${item.nombre}`}
                    >
                      +
                    </button>
                  </div>

                  <span className="carrito-item-subtotal">
                    Subtotal: {formatearPrecio(item.precio * item.quantity)}
                  </span>

                  <button
                    type="button"
                    className="carrito-quitar"
                    onClick={() => removeItemFromCart(item._id)}
                    aria-label={`Quitar ${item.nombre} del carrito`}
                  >
                    Quitar
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <section className="carrito-resumen" aria-label="Resumen de la compra">
          <div className="carrito-total">
            <span>Total</span>
            <strong aria-live="polite">{formatearPrecio(total)}</strong>
          </div>

          <button
            className="btn btn-primary"
            type="button"
            onClick={finalizarCompra}
            disabled={enviando}
          >
            {enviando ? "Enviando pedido..." : "Finalizar compra"}
          </button>
        </section>
      </main>
    </div>
  );
}

export default CartPage;
