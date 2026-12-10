const express = require("express");
const router = express.Router();
const User = require("../models/User.js");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const verificarToken = require("../middlewares/auth.middleware");

// Mismo mensaje para email inexistente y contraseña incorrecta: no revela qué emails existen
const CREDENCIALES_INVALIDAS = "Email o contraseña incorrectos";

// POST /api/auth/registro
router.post("/registro", async (req, res, next) => {
  try {
    const { nombre, email, password } = req.body ?? {};

    // Validar campos obligatorios (y que sean texto, para evitar inyección de operadores de Mongo)
    const sonTexto = [nombre, email, password].every((campo) => typeof campo === "string");
    if (!sonTexto || !nombre.trim() || !email.trim() || !password) {
      return res.status(400).json({
        error: "Todos los campos son obligatorios",
      });
    }

    // Validar contraseña
    if (password.length < 6) {
      return res.status(400).json({
        error: "La contraseña debe tener al menos 6 caracteres",
      });
    }

    // Verificar si el email ya existe
    const usuarioExistente = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (usuarioExistente) {
      return res.status(409).json({
        error: "El email ya está registrado",
      });
    }

    // Hashear contraseña
    const passwordHasheada = await bcrypt.hash(password, 10); // hasheo la contraseña

    // Crear usuario
    const nuevoUsuario = new User({
      nombre,
      email,
      password: passwordHasheada,
    });

    const usuarioGuardado = await nuevoUsuario.save();

    // Responder sin exponer la contraseña
    res.status(201).json({
      mensaje: "Usuario registrado correctamente",
      usuario: {
        id: usuarioGuardado._id,
        nombre: usuarioGuardado.nombre,
        email: usuarioGuardado.email,
      },
    });
  } catch (error) {
    // Manejar email duplicado
    if (error.code === 11000) {
      return res.status(409).json({
        error: "El email ya está registrado",
      });
    }

    // Errores de validación del modelo (por ejemplo, email mal formado): 400.
    // Cualquier otro error lo maneja el middleware como 500.
    if (error.name === "ValidationError") error.status = 400;
    return next(error);
  }
});

// POST /api/auth/login
router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body ?? {};

    // Validar que sean texto, para evitar inyección de operadores de Mongo
    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
      return res.status(400).json({ error: "Email y contraseña son obligatorios" });
    }

    const usuario = await User.findOne({ email: email.trim().toLowerCase() });
    const passwordOk = usuario ? await bcrypt.compare(password, usuario.password) : false;

    if (!passwordOk) {
      return res.status(401).json({ error: CREDENCIALES_INVALIDAS });
    }

    const datos = { id: usuario._id.toString(), nombre: usuario.nombre, email: usuario.email };
    const token = jwt.sign(datos, process.env.JWT_SECRET, { expiresIn: "1d" });

    res.json({ token, usuario: datos });
  } catch (error) {
    next(error);
  }
});

// GET /api/auth/yo: devuelve el usuario del token (sirve para probar el middleware)
router.get("/yo", verificarToken, (req, res) => {
  res.json({ usuario: req.usuario });
});

module.exports = router;
