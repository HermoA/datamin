import { Router } from 'express'
import { z } from 'zod'
import prisma from '../db.js'
import { verificarToken } from '../middlewares/auth.js'
import { verificarRol }   from '../middlewares/roles.js'

const router = Router()

const liquidacionSchema = z.object({
  empresaId:   z.string().uuid(),
  leyZnPct:    z.number().default(0),
  cotZn:       z.number().default(0),
  leyAgPct:    z.number().default(0),
  cotAg:       z.number().default(0),
  leyPbPct:    z.number().default(0),
  cotPb:       z.number().default(0),
  transporte:  z.number().default(0),
  anticiposBs: z.number().default(0),
  retenciones: z.array(z.object({
    tipo:       z.enum(['CNS','COMIBOL','COOPERATIVA','FEDECOMIN','FENCOMIN','SIP','REGALIA_MINERA','OTRO']),
    porcentaje: z.number().min(0).max(1),
  })),
})

// GET /api/liquidaciones/carga/:cargaId
router.get('/carga/:cargaId', verificarToken, async (req, res, next) => {
  try {
    const liquidacion = await prisma.liquidacion.findUnique({
      where:   { cargaId: req.params.cargaId },
      include: { retenciones: true, carga: true },
    })
    if (!liquidacion) return res.status(404).json({ ok: false, message: 'Liquidación no encontrada' })
    res.json({ ok: true, liquidacion })
  } catch (err) { next(err) }
})

// PUT /api/liquidaciones/carga/:cargaId — crear o actualizar (upsert)
router.put('/carga/:cargaId', verificarToken, verificarRol('PROPIETARIO','ADMIN','CONTADOR','OPERADOR'), async (req, res, next) => {
  try {
    const { retenciones, anticiposBs, empresaId, ...campos } = liquidacionSchema.parse(req.body)

    const carga = await prisma.carga.findUnique({ where: { id: req.params.cargaId } })
    if (!carga) return res.status(404).json({ ok: false, message: 'Carga no encontrada' })

    // ── Cálculos ─────────────────────────────
    const precioZn      = campos.leyZnPct * campos.cotZn
    const precioAg      = campos.leyAgPct * campos.cotAg
    const precioPb      = campos.leyPbPct * campos.cotPb
    const precioTmTotal = precioZn + precioAg + precioPb + campos.transporte

    const tc             = Number(carga.tipoCambio)
    const pesoNeto       = Number(carga.pesoNetoKg)
    const importeTotalBs = (pesoNeto * precioTmTotal * tc) / 1000

    const totalRetencionesBs = retenciones.reduce(
      (sum, r) => sum + importeTotalBs * r.porcentaje, 0
    )
    const importeParcialBs = Math.floor(importeTotalBs - totalRetencionesBs)
    const liquidoPagableBs = importeParcialBs - anticiposBs

    const liquidacion = await prisma.liquidacion.upsert({
      where:  { cargaId: req.params.cargaId },
      update: {
        ...campos, precioZn, precioAg, precioPb,
        precioTmTotal, importeTotalBs, totalRetencionesBs,
        importeParcialBs, anticiposBs, liquidoPagableBs,
        retenciones: {
          deleteMany: {},
          create: retenciones.map(r => ({
            tipo:       r.tipo,
            porcentaje: r.porcentaje,
            montoBs:    importeTotalBs * r.porcentaje,
          })),
        },
      },
      create: {
        cargaId: req.params.cargaId,
        ...campos, precioZn, precioAg, precioPb,
        precioTmTotal, importeTotalBs, totalRetencionesBs,
        importeParcialBs, anticiposBs, liquidoPagableBs,
        retenciones: {
          create: retenciones.map(r => ({
            tipo:       r.tipo,
            porcentaje: r.porcentaje,
            montoBs:    importeTotalBs * r.porcentaje,
          })),
        },
      },
      include: { retenciones: true },
    })

    res.json({ ok: true, liquidacion })
  } catch (err) {
    if (err instanceof z.ZodError) return res.status(400).json({ ok: false, errors: err.errors })
    next(err)
  }
})

// GET /api/liquidaciones/estadisticas/:loteId
router.get('/estadisticas/:loteId', verificarToken, async (req, res, next) => {
  try {
    const cargas = await prisma.carga.findMany({
      where:   { loteId: req.params.loteId },
      include: { liquidacion: { include: { retenciones: true } } },
    })

    const liquidadas       = cargas.filter(c => c.liquidacion)
    const totalCargas      = cargas.length
    const totalPesoBruto   = cargas.reduce((s, c) => s + Number(c.pesoBrutoKg), 0)
    const totalPesoNeto    = cargas.reduce((s, c) => s + Number(c.pesoNetoKg), 0)
    const totalImporte     = liquidadas.reduce((s, c) => s + Number(c.liquidacion.importeTotalBs), 0)
    const totalRetenciones = liquidadas.reduce((s, c) => s + Number(c.liquidacion.totalRetencionesBs), 0)
    const totalLiquido     = liquidadas.reduce((s, c) => s + Number(c.liquidacion.liquidoPagableBs), 0)

    const conZn      = liquidadas.filter(c => Number(c.liquidacion.leyZnPct) > 0)
    const conAg      = liquidadas.filter(c => Number(c.liquidacion.leyAgPct) > 0)
    const promedioLeyZn = conZn.length ? conZn.reduce((s, c) => s + Number(c.liquidacion.leyZnPct), 0) / conZn.length : 0
    const promedioLeyAg = conAg.length ? conAg.reduce((s, c) => s + Number(c.liquidacion.leyAgPct), 0) / conAg.length : 0

    res.json({
      ok: true,
      estadisticas: {
        totalCargas,
        cargasLiquidadas: liquidadas.length,
        totalPesoBruto,
        totalPesoNeto,
        totalImporte,
        totalRetenciones,
        totalLiquido,
        promedioLeyZn,
        promedioLeyAg,
      },
    })
  } catch (err) { next(err) }
})

export default router
