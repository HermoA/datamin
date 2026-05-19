import jwt from 'jsonwebtoken'

export const verificarToken = (req, res, next) => {
  // Acepta token por cookie o por header Authorization: Bearer <token>
  const token =
    req.cookies?.token ||
    req.headers?.authorization?.split(' ')[1]

  if (!token) {
    return res.status(401).json({ ok: false, message: 'No autorizado' })
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    req.usuario = payload   // { id, nombre, email }
    next()
  } catch {
    return res.status(401).json({ ok: false, message: 'Token inválido o expirado' })
  }
}
