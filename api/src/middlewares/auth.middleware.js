const jwt = require("jsonwebtoken");

// Protege una ruta: exige "Authorization: Bearer <token>" y deja el usuario en req.usuario
const verificarToken = (req, res, next) => {
  const [tipo, token] = (req.headers.authorization ?? "").split(" ");

  if (tipo !== "Bearer" || !token) {
    return res.status(401).json({ error: "Necesitás iniciar sesión para acceder" });
  }

  try {
    const { id, nombre, email } = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = { id, nombre, email };
    next();
  } catch {
    res.status(401).json({ error: "La sesión es inválida o venció. Iniciá sesión de nuevo" });
  }
};

module.exports = verificarToken;
