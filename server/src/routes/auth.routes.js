import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { z } from 'zod'
import prisma from '../db.js'
import { verificarToken } from '../middlewares/auth.js'

const router = Router()

// ── Schemas de validación ────────────────────
const registerSchema = z.object({
  nombre:   z.string().min(2),
  email:    z.string().email(),
  password: z.string().min(6),
  codigo:   z.string().optional(),  // código de invitación (opcional)
})

const loginSchema = z.object({
  email:    z.string().email(),
  password: z.string().min(1),
})

// ── POST /api/auth/register ──────────────────
router.post('/register', async (req, res, next) => {
  try {
    const { nombre, email, password, codigo } = registerSchema.parse(req.body)

    // Verificar si el email ya existe
    const existe = await prisma.usuario.findUnique({ where: { email } })
    if (existe) {
      return res.status(400).json({ ok: false, message: 'El email ya está registrado' })
    }

    const passwordHash = await bcrypt.hash(password, 10)

    // Crear usuario
    const usuario = await prisma.usuario.create({
      data: { nombre, email, passwordHash },
    })

    // Si viene con código de invitación, unirse a la empresa
    if (codigo) {
      const invitacion = await prisma.invitacion.findUnique({
        where: { codigo },
      })

      if (
        invitacion &&
        !invitacion.usado &&
        invitacion.expiresAt > new Date()
      ) {
        // Vincular usuario a la empresa con el rol de la invitación
        await prisma.empresaUsuario.create({
          data: {
            empresaId:    invitacion.empresaId,
            usuarioId:    usuario.id,
            rol:          invitacion.rol,
            esPropietario: false,
          },
        })

        // Marcar invitación como usada
        await prisma.invitacion.update({
          where: { id: invitacion.id },
          data:  { usado: true, usadoPor: usuario.id },
        })
      } else {
        // El usuario se crea igual, pero avisamos que el código falló
        return res.status(201).json({
          ok:      true,
          message: 'Usuario creado, pero el código de invitación es inválido o expiró',
          usuario: { id: usuario.id, nombre: usuario.nombre, email: usuario.email },
        })
      }
    }

    const token = generarToken(usuario)
    res.cookie('token', token, cookieOpts())

    res.status(201).json({
      ok:      true,
      message: 'Usuario registrado correctamente',
      usuario: { id: usuario.id, nombre: usuario.nombre, email: usuario.email },
    })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ ok: false, errors: err.errors })
    }
    next(err)
  }
})

// ── POST /api/auth/login ─────────────────────
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = loginSchema.parse(req.body)

    const usuario = await prisma.usuario.findUnique({
      where: { email },
      include: {
        membresias: {
          include: { empresa: true },
        },
      },
    })

    if (!usuario) {
      return res.status(401).json({ ok: false, message: 'Credenciales incorrectas' })
    }

    const passwordOk = await bcrypt.compare(password, usuario.passwordHash)
    if (!passwordOk) {
      return res.status(401).json({ ok: false, message: 'Credenciales incorrectas' })
    }

    const token = generarToken(usuario)
    res.cookie('token', token, cookieOpts())

    res.json({
      ok:      true,
      usuario: {
        id:        usuario.id,
        nombre:    usuario.nombre,
        email:     usuario.email,
        empresas:  usuario.membresias.map(m => ({
          id:            m.empresa.id,
          nombre:        m.empresa.nombre,
          rol:           m.rol,
          esPropietario: m.esPropietario,
        })),
      },
    })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ ok: false, errors: err.errors })
    }
    next(err)
  }
})

// ── POST /api/auth/logout ────────────────────
router.post('/logout', (_req, res) => {
  res.clearCookie('token')
  res.json({ ok: true, message: 'Sesión cerrada' })
})

// ── GET /api/auth/me ─────────────────────────
router.get('/me', verificarToken, async (req, res, next) => {
  try {
    const usuario = await prisma.usuario.findUnique({
      where: { id: req.usuario.id },
      include: {
        membresias: {
          include: { empresa: true },
        },
      },
    })

    res.json({
      ok: true,
      usuario: {
        id:       usuario.id,
        nombre:   usuario.nombre,
        email:    usuario.email,
        empresas: usuario.membresias.map(m => ({
          id:            m.empresa.id,
          nombre:        m.empresa.nombre,
          rol:           m.rol,
          esPropietario: m.esPropietario,
        })),
      },
    })
  } catch (err) {
    next(err)
  }
})

// ── Helpers ──────────────────────────────────
const generarToken = (usuario) =>
  jwt.sign(
    { id: usuario.id, nombre: usuario.nombre, email: usuario.email },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  )

const cookieOpts = () => ({
  httpOnly: true,
  secure:   process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge:   7 * 24 * 60 * 60 * 1000,  // 7 días en ms
})

export default router
