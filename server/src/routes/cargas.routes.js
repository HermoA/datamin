import { Router } from "express";
import { z } from "zod";
import prisma from "../db.js";
import { verificarToken } from "../middlewares/auth.js";
import { verificarRol } from "../middlewares/roles.js";

const router = Router();

const cargaSchema = z.object({
  loteId: z.string().uuid(),
  empresaId: z.string().uuid(),
  cooperativaId: z.string().uuid().optional(),
  numeroBoleta: z.string().optional(),
  nombreProveedor: z.string().optional(),
  fechaCompra: z.string().optional(),
  fechaLiquidacion: z.string().optional(),
  tipoMineral: z.string().min(1),
  pesoBrutoKg: z.number().positive(),
  humedadPct: z.number().min(0).max(1),
  tipoCambio: z.number().positive(),
});

// GET /api/cargas/lote/:loteId — listar cargas de un lote
router.get("/lote/:loteId", verificarToken, async (req, res, next) => {
  try {
    const cargas = await prisma.carga.findMany({
      where: { loteId: req.params.loteId },
      include: {
        cooperativa: true,
        liquidacion: {
          select: { liquidoPagableBs: true, importeTotalBs: true },
        },
      },
      orderBy: { numeroCarga: "asc" },
    });
    res.json({ ok: true, cargas });
  } catch (err) {
    next(err);
  }
});

// GET /api/cargas/:id — detalle de una carga
router.get("/:id", verificarToken, async (req, res, next) => {
  try {
    const carga = await prisma.carga.findUnique({
      where: { id: req.params.id },
      include: {
        cooperativa: true,
        liquidacion: { include: { retenciones: true } },
      },
    });
    if (!carga)
      return res
        .status(404)
        .json({ ok: false, message: "Carga no encontrada" });
    res.json({ ok: true, carga });
  } catch (err) {
    next(err);
  }
});

// POST /api/cargas — crear carga
router.post(
  "/",
  verificarToken,
  verificarRol("PROPIETARIO", "ADMIN", "OPERADOR"),
  async (req, res, next) => {
    try {
      const data = cargaSchema.parse(req.body);

      // Peso neto calculado automáticamente
      const pesoNetoKg = data.pesoBrutoKg * (1 - data.humedadPct);

      // Número de carga autoincremental por lote
      const ultima = await prisma.carga.findFirst({
        where: { loteId: data.loteId },
        orderBy: { numeroCarga: "desc" },
      });
      const numeroCarga = (ultima?.numeroCarga ?? 0) + 1;

      const { empresaId, ...cargaData } = data; // empresaId solo es para el middleware

      const carga = await prisma.carga.create({
        data: {
          ...cargaData,
          pesoNetoKg,
          numeroCarga,
          fechaCompra: data.fechaCompra
            ? new Date(data.fechaCompra)
            : undefined,
          fechaLiquidacion: data.fechaLiquidacion
            ? new Date(data.fechaLiquidacion)
            : undefined,
        },
      });
      res.status(201).json({ ok: true, carga });
    } catch (err) {
      if (err instanceof z.ZodError)
        return res.status(400).json({ ok: false, errors: err.errors });
      next(err);
    }
  },
);

// DELETE /api/cargas/:id — eliminar carga
router.delete(
  "/:id",
  verificarToken,
  verificarRol("PROPIETARIO", "ADMIN"),
  async (req, res, next) => {
    try {
      await prisma.carga.delete({ where: { id: req.params.id } });
      res.json({ ok: true, message: "Carga eliminada" });
    } catch (err) {
      next(err);
    }
  },
);
// PUT /api/cargas/:id — editar carga
router.put('/:id', verificarToken, verificarRol('PROPIETARIO','ADMIN','OPERADOR'), async (req, res, next) => {
  try {
    const schema = z.object({
      empresaId:        z.string().uuid(),
      cooperativaId:    z.string().uuid().optional(),
      numeroBoleta:     z.string().optional(),
      nombreProveedor:  z.string().optional(),
      fechaCompra:      z.string().optional(),
      fechaLiquidacion: z.string().optional(),
      tipoMineral:      z.string().optional(),
      pesoBrutoKg:      z.number().positive().optional(),
      humedadPct:       z.number().min(0).max(1).optional(),
      tipoCambio:       z.number().positive().optional(),
    })

    const { empresaId, ...data } = schema.parse(req.body)

    // Calcular peso neto si cambia peso o humedad
    let pesoNetoKg = undefined
    if (data.pesoBrutoKg !== undefined || data.humedadPct !== undefined) {
      const cargaActual = await prisma.carga.findUnique({ where: { id: req.params.id } })
      const pesoBruto = data.pesoBrutoKg ?? Number(cargaActual.pesoBrutoKg)
      const humedad   = data.humedadPct  ?? Number(cargaActual.humedadPct)
      pesoNetoKg = pesoBruto * (1 - humedad)
    }

    const carga = await prisma.carga.update({
      where: { id: req.params.id },
      data:  {
        ...data,
        ...(pesoNetoKg !== undefined && { pesoNetoKg }),
        fechaCompra:      data.fechaCompra      ? new Date(data.fechaCompra)      : undefined,
        fechaLiquidacion: data.fechaLiquidacion ? new Date(data.fechaLiquidacion) : undefined,
      },
    })

    res.json({ ok: true, carga })
  } catch (err) {
    if (err instanceof z.ZodError) return res.status(400).json({ ok: false, errors: err.errors })
    next(err)
  }
})

export default router;
