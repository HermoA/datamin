import prisma from '../db.js'

// Uso: verificarRol('ADMIN', 'PROPIETARIO')
export const verificarRol = (...rolesPermitidos) => {
  return async (req, res, next) => {
    // empresaId viene del param de la ruta o del body
    const empresaId = req.params.empresaId || req.body.empresaId

    if (!empresaId) {
      return res.status(400).json({ ok: false, message: 'empresaId requerido' })
    }

    const membresia = await prisma.empresaUsuario.findUnique({
      where: {
        empresaId_usuarioId: {
          empresaId,
          usuarioId: req.usuario.id,
        },
      },
    })

    if (!membresia) {
      return res.status(403).json({ ok: false, message: 'No perteneces a esta empresa' })
    }

    if (!rolesPermitidos.includes(membresia.rol)) {
      return res.status(403).json({
        ok: false,
        message: `Se requiere rol: ${rolesPermitidos.join(' o ')}`,
      })
    }

    req.membresia = membresia  // disponible en el controller
    next()
  }
}
