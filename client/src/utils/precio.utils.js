// Precio en pesos argentinos, sin centavos, para toda la tienda.
const formateadorPrecio = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});

export const formatearPrecio = (valor) => formateadorPrecio.format(valor);
