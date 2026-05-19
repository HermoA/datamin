import { Router } from 'express'
import { z } from 'zod'
import prisma from '../db.js'
import { verificarToken } from '../middlewares/auth.js'

const router = Router()

const schema = z.object({
  nombre:   z.string().min(2),
  codigo:   z.string().optional(),
  contacto: z.string().optional(),
})

// GET /api/cooperativas — listar todas
router.get('/', verificarToken, async (_req, res, next) => {
  try {
    const cooperativas = await prisma.cooperativa.findMany({
      orderBy: { nombre: 'asc' },
    })
    res.json({ ok: true, cooperativas })
  } catch (err) { next(err) }
})

// POST /api/cooperativas — crear
router.post('/', verificarToken, async (req, res, next) => {
  try {
    const data = schema.parse(req.body)
    const cooperativa = await prisma.cooperativa.create({ data })
    res.status(201).json({ ok: true, cooperativa })
  } catch (err) {
    if (err instanceof z.ZodError) return res.status(400).json({ ok: false, errors: err.errors })
    next(err)
  }
})

// PUT /api/cooperativas/:id — actualizar
router.put('/:id', verificarToken, async (req, res, next) => {
  try {
    const data = schema.partial().parse(req.body)
    const cooperativa = await prisma.cooperativa.update({
      where: { id: req.params.id },
      data,
    })
    res.json({ ok: true, cooperativa })
  } catch (err) { next(err) }
})

export default router
