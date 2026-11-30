import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { CartContext } from "../context/CartContext";

const ProductCard = ({ producto }) => {
  const { addItemToCart } = useContext(CartContext);
  const navigate = useNavigate();

  const formateadorPrecio = new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  });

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
          <p className="product-price">{formateadorPrecio.format(producto.precio)}</p>
        </section>
      </section>

      <button className="btn-agregar-carrito" type="button" onClick={() => addItemToCart(producto)}>
        Agregar al carrito
      </button>
    </article>
  );
};

export default ProductCard;
