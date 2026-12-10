import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.js";
import { useCart } from "../context/CartContext.js";
import { formatearPrecio } from "../utils/precio.utils.js";

function ProductDetail({ producto }) {
  const { agregar } = useCart();
  const { estaLogueado } = useAuth();

  return (
    <>
      <Link className="btn-volver" to="/productos">
        ← Volver al listado
      </Link>

      <article className="ProductDetail">
        <img src={`../${producto.imagenUrl}`} alt={`Imagen del producto ${producto.nombre}`} />
        <section>
          <h2 className="product-name">{producto.nombre}</h2>
          <p className="product-price">{formatearPrecio(producto.precio)}</p>
          <p>{producto.descripcion}</p>
          <ul>
            {/* Removido temporalmente porque la BD no está guardando los detalles */}
            {/* {producto.detalles.map((detalle) => (
              <li key={detalle.titulo}>
                <strong>{detalle.titulo}:</strong> {detalle.descripcion}
              </li>
            ))} */}
          </ul>
          <button className="btn-agregar-carrito" type="button" onClick={() => agregar(producto)}>
            Agregar al carrito
          </button>
          {estaLogueado && (
            <>
              <Link className="btn-editar-producto" to={`/admin/editar-producto/${producto._id}`}>
                Editar producto
              </Link>
              <Link
                className="btn-eliminar-producto"
                to={`/admin/eliminar-producto/${producto._id}`}
              >
                Eliminar producto
              </Link>
            </>
          )}
        </section>
      </article>
    </>
  );
}

export default ProductDetail;
