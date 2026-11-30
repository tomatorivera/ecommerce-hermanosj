import { Route, Routes } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import { CartProvider } from "./context/CartProvider.jsx";
import CartPage from "./pages/CartPage.jsx";
import ContactPage from "./pages/ContactPage.jsx";
import CreateProductPage from "./pages/CreateProductPage.jsx";
import DeleteProductPage from "./pages/DeleteProductPage.jsx";
import EditProductPage from "./pages/EditProductPage.jsx";
import ProductDetailPage from "./pages/ProductDetailPage.jsx";
import ProductsPage from "./pages/ProductsPage.jsx";

import "./css/global.css";
import "./css/App.css";
import HomePage from "./pages/HomePage.jsx";

function App() {
  return (
    <CartProvider>
      <section className="app">
        <Navbar />

        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/productos" element={<ProductsPage />} />
          <Route path="/productos/:id" element={<ProductDetailPage />} />
          <Route path="/carrito" element={<CartPage />} />
          <Route path="/contacto" element={<ContactPage />} />
          <Route path="/admin/crear-producto" element={<CreateProductPage />} />
          <Route path="/admin/editar-producto/:id" element={<EditProductPage />} />
          <Route path="/admin/eliminar-producto/:id" element={<DeleteProductPage />} />
        </Routes>

        <Footer />
      </section>
    </CartProvider>
  );
}

export default App;
