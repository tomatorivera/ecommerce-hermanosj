const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const Product = require("../models/Product.js");
const Order = require("../models/Order.js");
const auth = require("../middlewares/auth.middleware.js");

// GET /api/pedidos/mios: pedidos del usuario logueado, del más nuevo al más viejo.
// Va antes de cualquier ruta con parámetro (p. ej. "/:id") para que "mios" no se tome como un id.
router.get("/mios", auth, async (req, res, next) => {
  try {
    const pedidos = await Order.find({ usuario: req.usuario.id }).sort({ createdAt: -1 });
    return res.json(pedidos);
  } catch (error) {
    return next(error);
  }
});

// POST /api/pedidos
router.post("/", auth, async (req, res, next) => {
  try {
    const { items } = req.body ?? {};

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "El carrito está vacío" });
    }

    const itemsValidos = items.every(
      (item) =>
        item &&
        mongoose.isValidObjectId(item.productoId) &&
        Number.isInteger(item.cantidad) &&
        item.cantidad > 0,
    );

    if (!itemsValidos) {
      return res.status(400).json({
        error:
          "Items inválidos: se espera [{ productoId, cantidad }] con cantidad entera mayor a 0",
      });
    }

    const ids = [...new Set(items.map((item) => String(item.productoId)))];
    const productos = await Product.find({ _id: { $in: ids } });
    const porId = new Map(productos.map((producto) => [String(producto._id), producto]));

    const faltantes = ids.filter((id) => !porId.has(id));
    if (faltantes.length > 0) {
      return res.status(400).json({
        error: `Productos inexistentes: ${faltantes.join(", ")}`,
      });
    }

    // Precio y nombre salen de la base, no del cliente.
    const itemsPedido = items.map(({ productoId, cantidad }) => {
      const producto = porId.get(String(productoId));
      return {
        producto: producto._id,
        nombre: producto.nombre,
        precio: producto.precio,
        cantidad,
      };
    });

    // El total lo calcula el modelo a partir de los items (ver Order.js).
    const pedido = await Order.create({ usuario: req.usuario.id, items: itemsPedido });

    return res.status(201).json(pedido);
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
