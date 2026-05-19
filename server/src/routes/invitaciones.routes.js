import { Router } from 'express'
import { z } from 'zod'
import crypto from 'node:crypto'
import prisma from '../db.js'
import { verificarToken } from '../middlewares/auth.js'
import { verificarRol }   from '../middlewares/roles.js'

const router = Router()

const invitacionSchema = z.object({
  empresaId: z.string().uuid(),
  rol: z.enum(['ADMIN', 'CONTADOR', 'OPERADOR', 'VISOR']),
})

// ── POST /api/invitaciones ───────────────────
// Generar código de invitación
router.post('/', verificarToken, verificarRol('PROPIETARIO', 'ADMIN'), async (req, res, next) => {
  try {
    const { empresaId, rol } = invitacionSchema.parse(req.body)

    // Generar código único de 10 caracteres
    const codigo = crypto.randomBytes(5).toString('hex').toUpperCase()

    const invitacion = await prisma.invitacion.create({
      data: {
        empresaId,
        creadoPor: req.usuario.id,
        codigo,
        rol,
        expiresAt: new Date(Date.now() + 48 * 60 * 60 * 1000), // 48 horas
      },
    })

    res.status(201).json({
      ok: true,
      invitacion: {
        id:        invitacion.id,
        codigo:    invitacion.codigo,
        rol:       invitacion.rol,
        expiresAt: invitacion.expiresAt,
      },
    })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ ok: false, errors: err.errors })
    }
    next(err)
  }
})

// ── GET /api/invitaciones/verificar/:codigo ──
// Verificar si un código es válido (antes de registrarse)
router.get('/verificar/:codigo', async (req, res, next) => {
  try {
    const invitacion = await prisma.invitacion.findUnique({
      where:   { codigo: req.params.codigo },
      include: { empresa: { select: { id: true, nombre: true } } },
    })

    if (!invitacion) {
      return res.status(404).json({ ok: false, message: 'Código inválido' })
    }

    if (invitacion.usado) {
      return res.status(400).json({ ok: false, message: 'Este código ya fue usado' })
    }

    if (invitacion.expiresAt < new Date()) {
      return res.status(400).json({ ok: false, message: 'El código expiró' })
    }

    res.json({
      ok: true,
      invitacion: {
        empresa:   invitacion.empresa,
        rol:       invitacion.rol,
        expiresAt: invitacion.expiresAt,
      },
    })
  } catch (err) {
    next(err)
  }
})

// ── GET /api/invitaciones/:empresaId ─────────
// Listar invitaciones de una empresa
router.get('/:empresaId', verificarToken, verificarRol('PROPIETARIO', 'ADMIN'), async (req, res, next) => {
  try {
    const invitaciones = await prisma.invitacion.findMany({
      where:   { empresaId: req.params.empresaId },
      include: {
        creadoPorUsuario: { select: { nombre: true } },
      },
      orderBy: { createdAt: 'desc' },
    })

    res.json({ ok: true, invitaciones })
  } catch (err) {
    next(err)
  }
})

// ── DELETE /api/invitaciones/:id ─────────────
// Revocar una invitación
router.delete('/:id', verificarToken, async (req, res, next) => {
  try {
    const invitacion = await prisma.invitacion.findUnique({
      where: { id: req.params.id },
    })

    if (!invitacion) {
      return res.status(404).json({ ok: false, message: 'Invitación no encontrada' })
    }

    if (invitacion.usado) {
      return res.status(400).json({ ok: false, message: 'No se puede revocar una invitación ya usada' })
    }

    await prisma.invitacion.delete({ where: { id: req.params.id } })

    res.json({ ok: true, message: 'Invitación revocada' })
  } catch (err) {
    next(err)
  }
})
// POST /api/invitaciones/usar — unirse a empresa con código (usuario ya registrado)
router.post('/usar', verificarToken, async (req, res, next) => {
  try {
    const { codigo } = z.object({ codigo: z.string() }).parse(req.body)

    const invitacion = await prisma.invitacion.findUnique({
      where: { codigo },
      include: { empresa: true },
    })

    if (!invitacion)          return res.status(404).json({ ok: false, message: 'Código inválido' })
    if (invitacion.usado)     return res.status(400).json({ ok: false, message: 'Código ya usado' })
    if (invitacion.expiresAt < new Date()) return res.status(400).json({ ok: false, message: 'Código expirado' })

    await prisma.empresaUsuario.create({
      data: {
        empresaId:     invitacion.empresaId,
        usuarioId:     req.usuario.id,
        rol:           invitacion.rol,
        esPropietario: false,
      },
    })

    await prisma.invitacion.update({
      where: { id: invitacion.id },
      data:  { usado: true, usadoPor: req.usuario.id },
    })

    res.json({ ok: true, empresa: invitacion.empresa })
  } catch (err) {
    if (err instanceof z.ZodError) return res.status(400).json({ ok: false, errors: err.errors })
    next(err)
  }
})
export default router
