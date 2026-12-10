import { useEffect, useState } from "react";

import { CartContext } from "./CartContext.js";

const CLAVE_STORAGE = "carrito";

// El carrito se guarda en localStorage para no perderlo al recargar la página.
const leerCarritoGuardado = () => {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE_STORAGE));
    return Array.isArray(guardado) ? guardado : [];
  } catch {
    return [];
  }
};

export const CartProvider = ({ children }) => {
  // Cada item: { _id, nombre, precio, imagenUrl, cantidad }
  const [items, setItems] = useState(leerCarritoGuardado);

  useEffect(() => {
    localStorage.setItem(CLAVE_STORAGE, JSON.stringify(items));
  }, [items]);

  // Total de unidades (no de líneas) y monto total del carrito
  const cantidadTotal = items.reduce((suma, item) => suma + item.cantidad, 0);
  const total = items.reduce((suma, item) => suma + item.precio * item.cantidad, 0);

  const agregar = (producto) => {
    setItems((actuales) => {
      const yaEsta = actuales.some((item) => item._id === producto._id);

      if (yaEsta)
        return actuales.map((item) =>
          item._id === producto._id ? { ...item, cantidad: item.cantidad + 1 } : item,
        );

      const { _id, nombre, precio, imagenUrl } = producto;
      return [...actuales, { _id, nombre, precio, imagenUrl, cantidad: 1 }];
    });
  };

  const quitar = (productoId) => {
    setItems((actuales) => actuales.filter((item) => item._id !== productoId));
  };

  // Con cantidad 0 o menos, el producto sale del carrito
  const cambiarCantidad = (productoId, cantidad) => {
    if (cantidad < 1) {
      quitar(productoId);
      return;
    }

    setItems((actuales) =>
      actuales.map((item) => (item._id === productoId ? { ...item, cantidad } : item)),
    );
  };

  const vaciar = () => setItems([]);

  return (
    <CartContext.Provider
      value={{ items, cantidadTotal, total, agregar, quitar, cambiarCantidad, vaciar }}
    >
      {children}
    </CartContext.Provider>
  );
};
