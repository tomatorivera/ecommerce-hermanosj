import { useContext } from "react";
import { Link } from "react-router-dom";
import { CartContext } from "../context/CartContext";
import { formatearPrecio } from "../utils/precio.utils.js";
import "../css/carrito.css";

function CartPage() {
  const { cartItems, updateQuantity, removeItemFromCart } = useContext(CartContext);

  const total = cartItems.reduce((suma, item) => suma + item.precio * item.quantity, 0);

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
        </section>
      </main>
    </div>
  );
}

export default CartPage;
