import { Router } from 'express'
import { z } from 'zod'
import prisma from '../db.js'
import { verificarToken } from '../middlewares/auth.js'
import { verificarRol }   from '../middlewares/roles.js'

const router = Router()

const empresaSchema = z.object({
  nombre:   z.string().min(2),
  nit:      z.string().optional(),
  direccion: z.string().optional(),
})

// ── POST /api/empresas ───────────────────────
// Crear empresa (cualquier usuario autenticado)
router.post('/', verificarToken, async (req, res, next) => {
  try {
    const data = empresaSchema.parse(req.body)

    const empresa = await prisma.empresa.create({ data })

    // El creador se convierte en PROPIETARIO automáticamente
    await prisma.empresaUsuario.create({
      data: {
        empresaId:     empresa.id,
        usuarioId:     req.usuario.id,
        rol:           'PROPIETARIO',
        esPropietario: true,
      },
    })

    res.status(201).json({ ok: true, empresa })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ ok: false, errors: err.errors })
    }
    next(err)
  }
})

// ── GET /api/empresas/mias ───────────────────
// Listar empresas a las que pertenece el usuario
router.get('/mias', verificarToken, async (req, res, next) => {
  try {
    const membresias = await prisma.empresaUsuario.findMany({
      where:   { usuarioId: req.usuario.id },
      include: { empresa: true },
    })

    const empresas = membresias.map(m => ({
      ...m.empresa,
      rol:           m.rol,
      esPropietario: m.esPropietario,
    }))

    res.json({ ok: true, empresas })
  } catch (err) {
    next(err)
  }
})

// ── GET /api/empresas/:empresaId ─────────────
router.get('/:empresaId', verificarToken, verificarRol('PROPIETARIO', 'ADMIN', 'CONTADOR', 'OPERADOR', 'VISOR'), async (req, res, next) => {
  try {
    const empresa = await prisma.empresa.findUnique({
      where:   { id: req.params.empresaId },
      include: {
        miembros: {
          include: { usuario: { select: { id: true, nombre: true, email: true } } },
        },
      },
    })

    res.json({ ok: true, empresa })
  } catch (err) {
    next(err)
  }
})

// ── PUT /api/empresas/:empresaId ─────────────
router.put('/:empresaId', verificarToken, verificarRol('PROPIETARIO', 'ADMIN'), async (req, res, next) => {
  try {
    const data = empresaSchema.partial().parse(req.body)

    const empresa = await prisma.empresa.update({
      where: { id: req.params.empresaId },
      data,
    })

    res.json({ ok: true, empresa })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ ok: false, errors: err.errors })
    }
    next(err)
  }
})

// ── DELETE /api/empresas/:empresaId/usuarios/:usuarioId ─
// Remover un usuario de la empresa
router.delete('/:empresaId/usuarios/:usuarioId', verificarToken, verificarRol('PROPIETARIO', 'ADMIN'), async (req, res, next) => {
  try {
    const { empresaId, usuarioId } = req.params

    // No puede removerse a sí mismo ni al propietario
    const objetivo = await prisma.empresaUsuario.findUnique({
      where: { empresaId_usuarioId: { empresaId, usuarioId } },
    })

    if (!objetivo) {
      return res.status(404).json({ ok: false, message: 'Usuario no encontrado en la empresa' })
    }

    if (objetivo.esPropietario) {
      return res.status(403).json({ ok: false, message: 'No se puede remover al propietario' })
    }

    await prisma.empresaUsuario.delete({
      where: { empresaId_usuarioId: { empresaId, usuarioId } },
    })

    res.json({ ok: true, message: 'Usuario removido de la empresa' })
  } catch (err) {
    next(err)
  }
})

export default router
