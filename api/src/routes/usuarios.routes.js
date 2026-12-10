const express = require("express");
const router = express.Router();
const User = require("../models/User.js");
const auth = require("../middlewares/auth.middleware.js");

// GET /api/usuarios/perfil: datos del usuario logueado, leídos de la base (nunca el hash)
router.get("/perfil", auth, async (req, res, next) => {
  try {
    const usuario = await User.findById(req.usuario.id).select("nombre email createdAt");

    // El token puede seguir siendo válido aunque el usuario ya no exista
    if (!usuario) return res.status(404).json({ error: "Usuario no encontrado" });

    return res.json({
      id: usuario._id,
      nombre: usuario.nombre,
      email: usuario.email,
      createdAt: usuario.createdAt,
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
