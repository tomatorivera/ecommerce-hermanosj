import { createContext, useContext } from "react";

// El contexto vive en un .js (sin JSX) y el Provider en CartProvider.jsx.
export const CartContext = createContext(null);

// Devuelve { items, cantidadTotal, total, agregar, quitar, cambiarCantidad, vaciar }.
export const useCart = () => {
  const contexto = useContext(CartContext);
  if (!contexto) throw new Error("useCart() se tiene que usar dentro de <CartProvider>");
  return contexto;
};
