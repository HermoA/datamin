import { Router } from 'express'
import { z } from 'zod'
import prisma from '../db.js'
import { verificarToken } from '../middlewares/auth.js'
import { verificarRol }   from '../middlewares/roles.js'

const router = Router()

const loteSchema = z.object({
  empresaId:   z.string().uuid(),
  codigo:      z.string().min(1),
  descripcion: z.string().optional(),
  fechaInicio: z.string().optional(),
  fechaFin:    z.string().optional(),
})

// GET /api/lotes/:empresaId — listar lotes de una empresa
router.get('/:empresaId', verificarToken, verificarRol('PROPIETARIO','ADMIN','CONTADOR','OPERADOR','VISOR'), async (req, res, next) => {
  try {
    const lotes = await prisma.lote.findMany({
      where:   { empresaId: req.params.empresaId },
      include: { _count: { select: { cargas: true } } },
      orderBy: { createdAt: 'desc' },
    })
    res.json({ ok: true, lotes })
  } catch (err) { next(err) }
})

// POST /api/lotes — crear lote
router.post('/', verificarToken, verificarRol('PROPIETARIO','ADMIN','OPERADOR'), async (req, res, next) => {
  try {
    const { empresaId, codigo, descripcion, fechaInicio, fechaFin } = loteSchema.parse(req.body)
    const lote = await prisma.lote.create({
      data: {
        empresaId, codigo, descripcion,
        fechaInicio: fechaInicio ? new Date(fechaInicio) : undefined,
        fechaFin:    fechaFin    ? new Date(fechaFin)    : undefined,
      },
    })
    res.status(201).json({ ok: true, lote })
  } catch (err) {
    if (err instanceof z.ZodError) return res.status(400).json({ ok: false, errors: err.errors })
    next(err)
  }
})

// PATCH /api/lotes/:id/estado — cambiar estado
router.patch('/:id/estado', verificarToken, verificarRol('PROPIETARIO','ADMIN'), async (req, res, next) => {
  try {
    const { empresaId, estado } = z.object({
      empresaId: z.string().uuid(),
      estado:    z.enum(['ABIERTO','CERRADO','LIQUIDADO']),
    }).parse(req.body)

    const lote = await prisma.lote.update({
      where: { id: req.params.id },
      data:  { estado },
    })
    res.json({ ok: true, lote })
  } catch (err) { next(err) }
})

export default router
