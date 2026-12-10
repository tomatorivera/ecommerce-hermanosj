import { useState } from "react";
import { Route, Routes } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ContactPage from "./pages/ContactPage.jsx";
import CreateProductPage from "./pages/CreateProductPage.jsx";
import DeleteProductPage from "./pages/DeleteProductPage.jsx";
import EditProductPage from "./pages/EditProductPage.jsx";
import ProductDetailPage from "./pages/ProductDetailPage.jsx";
import ProductsPage from "./pages/ProductsPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";

import "./css/global.css";
import "./css/App.css";
import HomePage from "./pages/HomePage.jsx";

function App() {
  // Carrito de compras: lista de productos agregados, cada uno con su cantidad
  const [carrito, setCarrito] = useState([]);

  // Total de unidades, no de líneas del carrito
  const cantidadTotal = carrito.reduce((total, item) => total + item.cantidad, 0);

  const agregarAlCarrito = (producto) => {
    setCarrito((carritoActual) => {
      const yaEstaEnCarrito = carritoActual.some((item) => item._id === producto._id);

      if (yaEstaEnCarrito)
        return carritoActual.map((item) =>
          item._id === producto._id ? { ...item, cantidad: item.cantidad + 1 } : item,
        );

      return [...carritoActual, { ...producto, cantidad: 1 }];
    });
  };

  return (
    <section className="app">
      <Navbar cantidadCarrito={cantidadTotal} />

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/productos" element={<ProductsPage onAgregarCarrito={agregarAlCarrito} />} />
        <Route
          path="/productos/:id"
          element={<ProductDetailPage onAgregarCarrito={agregarAlCarrito} />}
        />
        <Route path="/contacto" element={<ContactPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/registro" element={<RegisterPage />} />
        <Route path="/admin/crear-producto" element={<CreateProductPage />} />
        <Route path="/admin/editar-producto/:id" element={<EditProductPage />} />
        <Route path="/admin/eliminar-producto/:id" element={<DeleteProductPage />} />
      </Routes>

      <Footer />
    </section>
  );
}

export default App;
