import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.js";

// Sin sesión redirige a /login y guarda la ubicación actual para volver después del login
export default function ProtectedRoute({ children }) {
  const { estaLogueado } = useAuth();
  const location = useLocation();

  if (!estaLogueado) return <Navigate to="/login" state={{ from: location }} replace />;

  return children;
}
