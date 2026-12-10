// seed.js — carga el array de productos.js en MongoDB y crea un usuario de prueba.
// Se corre con: npm run seed
//
// Credenciales del usuario de prueba (solo para desarrollo):
//   email:      prueba@hermanosjota.com
//   contraseña: prueba123
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Product = require("./src/models/Product");
const User = require("./src/models/User");
const productos = require("./data/productos");

const USUARIO_PRUEBA = {
  nombre: "Usuario de prueba",
  email: "prueba@hermanosjota.com",
  password: "prueba123",
};

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);

  // El array usa "imagen" e "id"; el modelo usa "imagenUrl" y Mongo pone su propio _id.
  // eslint-disable-next-line no-unused-vars
  const documentos = productos.map(({ id, imagen, ...resto }) => ({ ...resto, imagenUrl: imagen }));

  await Product.deleteMany({});
  const creados = await Product.insertMany(documentos);
  console.log(`🌱 ${creados.length} productos cargados en ${mongoose.connection.name}`);

  // El usuario de prueba es idempotente: si el email ya existe, no se duplica
  const existe = await User.exists({ email: USUARIO_PRUEBA.email });
  if (existe) {
    console.log(`👤 Usuario de prueba ya existente: ${USUARIO_PRUEBA.email}`);
  } else {
    await User.create({
      ...USUARIO_PRUEBA,
      password: await bcrypt.hash(USUARIO_PRUEBA.password, 10),
    });
    console.log(`👤 Usuario de prueba creado: ${USUARIO_PRUEBA.email}`);
  }

  await mongoose.disconnect();
}

seed().catch((error) => {
  console.error(":x: Falló el seed:", error.message);
  process.exit(1);
});
