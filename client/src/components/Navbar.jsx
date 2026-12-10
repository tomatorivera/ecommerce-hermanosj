import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.js";
import logo from "../assets/logo.svg";
import { useCart } from "../context/CartContext.js";
import "../css/Navbar.css";

function Navbar() {
  const { cantidadTotal } = useCart();
  const { usuario, estaLogueado, logout } = useAuth();

  return (
    <header className="navbar">
      <nav className="navbar-contenido" aria-label="Navegación principal">
        <Link className="navbar-marca" to="/">
          <img className="navbar-logo" src={logo} alt="Logo de los hermanos jota" />
          <span>Hermanos Jota</span>
        </Link>

        <ul className="navbar-links">
          <li>
            <Link to="/">Inicio</Link>
          </li>
          <li>
            <Link to="/productos">Productos</Link>
          </li>
          <li>
            <Link to="/contacto">Contacto</Link>
          </li>
        </ul>
        <div className="navbar-auth">
          {estaLogueado ? (
            <>
              <Link to="/perfil">Mi perfil</Link>
              <Link to="/mis-pedidos">Mis pedidos</Link>
              <span className="navbar-usuario">{usuario.nombre}</span>
              <button type="button" className="navbar-logout" onClick={logout}>
                Cerrar sesión
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Ingresar</Link>
              <Link to="/registro" className="navbar-registro">
                Crear cuenta
              </Link>
            </>
          )}
        </div>

        <Link
          className="navbar-carrito"
          to="/carrito"
          aria-label={`Ver carrito, ${cantidadTotal} productos`}
        >
          <svg
            className="navbar-carrito-icono"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M6 7h12l1 13H5L6 7z" />
            <path d="M9 7V5a3 3 0 0 1 6 0v2" />
          </svg>
          <span className="navbar-carrito-contador" aria-live="polite">
            {cantidadTotal}
          </span>
        </Link>
      </nav>
    </header>
  );
}

export default Navbar;
