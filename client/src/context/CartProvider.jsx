import { useState } from "react";

import { CartContext } from "./CartContext.js";

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);

  const addItemToCart = (productToAdd) => {
    setCartItems((prevItems) => {
      // Verificamos si el producto ya está en el carrito
      const existingItem = prevItems.find((item) => item._id === productToAdd._id);

      if (existingItem) {
        // Si ya existe, aumentamos su cantidad
        return prevItems.map((item) =>
          item._id === productToAdd._id ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      // Si es nuevo, lo añadimos al array con cantidad 1
      return [...prevItems, { ...productToAdd, quantity: 1 }];
    });
  };

  const removeItemFromCart = (productoId) => {
    setCartItems((prevItems) => prevItems.filter((item) => item._id !== productoId));
  };

  const updateQuantity = (productoId, cantidad) => {
    // Con cantidad 0 o menos, el producto sale del carrito
    if (cantidad < 1) {
      removeItemFromCart(productoId);
      return;
    }

    setCartItems((prevItems) =>
      prevItems.map((item) => (item._id === productoId ? { ...item, quantity: cantidad } : item)),
    );
  };

  const clearCart = () => setCartItems([]);

  return (
    <CartContext.Provider
      value={{ cartItems, addItemToCart, removeItemFromCart, updateQuantity, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
};
