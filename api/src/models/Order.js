// models/Order.js
const mongoose = require("mongoose");

// Cada línea del pedido guarda un snapshot del producto (nombre y precio),
// así el pedido no cambia si luego editan o borran el producto.
const orderItemSchema = new mongoose.Schema(
  {
    producto: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: [true, "El producto es obligatorio"],
    },
    nombre: {
      type: String,
      required: [true, "El nombre es obligatorio"],
      trim: true,
    },
    precio: {
      type: Number,
      required: [true, "El precio es obligatorio"],
      min: [0, "El precio no puede ser negativo"],
    },
    cantidad: {
      type: Number,
      required: [true, "La cantidad es obligatoria"],
      min: [1, "La cantidad debe ser al menos 1"],
    },
  },
  // Las líneas no necesitan un _id propio: viven dentro del pedido.
  { _id: false },
);

const orderSchema = new mongoose.Schema(
  {
    usuario: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "El usuario es obligatorio"],
      // Para poder listar "mis pedidos" filtrando por usuario.
      index: true,
    },
    items: {
      type: [orderItemSchema],
      validate: {
        validator: (items) => Array.isArray(items) && items.length > 0,
        message: "El pedido debe tener al menos un producto",
      },
    },
    total: {
      type: Number,
      required: [true, "El total es obligatorio"],
      min: [0, "El total no puede ser negativo"],
    },
  },
  { timestamps: true },
);

// El total siempre se calcula desde los items; no se confía en el valor del cliente.
orderSchema.pre("validate", function () {
  if (Array.isArray(this.items) && this.items.length > 0) {
    this.total = this.items.reduce((suma, item) => suma + item.precio * item.cantidad, 0);
  }
});

module.exports = mongoose.model("Order", orderSchema);
