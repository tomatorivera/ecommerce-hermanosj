import { useState } from "react";
import { Link } from "react-router-dom";
import { useRequestAutenticado } from "../hooks/useRequestAutenticado.js";

import ProductForm from "../components/ProductForm.jsx";

const CreateProductPage = () => {
  const enviar = useRequestAutenticado();
  const [productoCreado, setProductoCreado] = useState(null);

  const crearProducto = async (datos) => {
    setProductoCreado(null);

    // Si falla, el form muestra el mensaje de error
    const data = await enviar("POST", "/productos", datos, "Ocurrió un error creando el producto");

    setProductoCreado(data.producto);
  };

  return (
    <div className="app-contenido">
      <main>
        <Link className="btn-volver" to="/productos">
          ← Volver al listado
        </Link>

        <section className="card card--angosta" aria-labelledby="crear-producto-title">
          <h2 id="crear-producto-title">Nuevo producto</h2>

          <ProductForm btnText="Crear producto" onSubmit={crearProducto} resetOnSubmit />

          {productoCreado && (
            <>
              <p className="alert alert--success product-form-status" role="status">
                Producto "{productoCreado.nombre}" creado correctamente.
              </p>
              <Link to={`/productos/${productoCreado._id}`}>Ver producto</Link>
            </>
          )}
        </section>
      </main>
    </div>
  );
};

export default CreateProductPage;
