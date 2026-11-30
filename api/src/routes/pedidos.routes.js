const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const Product = require("../models/Product.js");
const Order = require("../models/Order.js");
const auth = require("../middlewares/auth.middleware.js");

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

    // Cantidad total pedida por producto, para validar y descontar stock.
    const cantidades = new Map();
    for (const { productoId, cantidad } of items) {
      const id = String(productoId);
      cantidades.set(id, (cantidades.get(id) ?? 0) + cantidad);
    }

    const sinStock = [];
    for (const [id, cantidad] of cantidades) {
      const producto = porId.get(id);
      if (producto.stock < cantidad) {
        sinStock.push(`${producto.nombre} (disponible: ${producto.stock}, pedido: ${cantidad})`);
      }
    }

    if (sinStock.length > 0) {
      return res.status(400).json({
        error: `Stock insuficiente: ${sinStock.join(", ")}`,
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

    const total = itemsPedido.reduce((suma, item) => suma + item.precio * item.cantidad, 0);

    // Se descuenta stock de forma atómica; si algo falla, se restaura lo ya descontado.
    const descontados = [];
    try {
      for (const [id, cantidad] of cantidades) {
        const actualizado = await Product.findOneAndUpdate(
          { _id: id, stock: { $gte: cantidad } },
          { $inc: { stock: -cantidad } },
        );

        if (!actualizado) {
          const error = new Error(`No hay stock suficiente de ${porId.get(id).nombre}`);
          error.status = 400;
          throw error;
        }

        descontados.push({ id, cantidad });
      }

      const pedido = await Order.create({
        usuario: req.usuario._id,
        items: itemsPedido,
        total,
      });

      return res.status(201).json(pedido);
    } catch (error) {
      await Promise.all(
        descontados.map(({ id, cantidad }) =>
          Product.updateOne({ _id: id }, { $inc: { stock: cantidad } }),
        ),
      );

      console.log(error);
      if (!error.status) error.status = 500;
      return next(error);
    }
  } catch (error) {
    console.log(error);
    return next(error);
  }
});

module.exports = router;
