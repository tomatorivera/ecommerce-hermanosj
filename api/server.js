require("dotenv").config();

const express = require("express");
const cors = require("cors");
const logger = require("./src/middlewares/logger.middleware");
const notFound = require("./src/middlewares/not-found.middleware");
const errorHandler = require("./src/middlewares/error.middleware");
const conectarDB = require("./db");

// Sin JWT_SECRET no se pueden firmar ni verificar tokens: mejor fallar al iniciar que en el primer login
if (!process.env.JWT_SECRET) {
  console.error(
    ":x: Falta la variable de entorno JWT_SECRET. Definila en api/.env (ver .env.example).",
  );
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares generales
app.use(logger);
app.use(express.json());
app.use(cors());

// Rutas
const healthRoutes = require("./src/routes/health.routes");
const contactoRoutes = require("./src/routes/contact.routes");
const productosRoutes = require("./src/routes/productos.routes");
const authRoutes = require("./src/routes/auth.routes");
const pedidosRoutes = require("./src/routes/pedidos.routes");
const usuariosRoutes = require("./src/routes/usuarios.routes");

app.use("/api/contacto", contactoRoutes);
app.use("/api/ping", healthRoutes);
app.use("/api/productos", productosRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/pedidos", pedidosRoutes);
app.use("/api/usuarios", usuariosRoutes);

// Manejo de errores: van después de las rutas
app.use(notFound);
app.use(errorHandler);

// App
conectarDB().then(() => {
  app.listen(PORT, () => console.log(`\n🚀 App corriendo en http://localhost:${PORT}\n`));
});
