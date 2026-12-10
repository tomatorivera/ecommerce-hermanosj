import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext.js";
import { formatearPrecio } from "../utils/precio.utils.js";

const ProductCard = ({ producto }) => {
  const { agregar } = useCart();
  const navigate = useNavigate();

  return (
    <article className="product-card">
      <section onClick={() => navigate(`/productos/${encodeURIComponent(producto._id)}`)}>
        <img
          className="product-image"
          src={`../${producto.imagenUrl}`}
          alt={`Imagen del producto ${producto.nombre}`}
          loading="lazy"
        />
        <section className="product-body">
          <h3 className="product-name">{producto.nombre}</h3>
          <p className="product-price">{formatearPrecio(producto.precio)}</p>
        </section>
      </section>

      <button className="btn-agregar-carrito" type="button" onClick={() => agregar(producto)}>
        Agregar al carrito
      </button>
    </article>
  );
};

export default ProductCard;
