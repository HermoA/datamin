import express from 'express'
import cors from 'cors'
import morgan from 'morgan'
import cookieParser from 'cookie-parser'
import dotenv from 'dotenv'

// Routes
import authRoutes          from './routes/auth.routes.js'
import empresasRoutes      from './routes/empresas.routes.js'
import invitacionesRoutes  from './routes/invitaciones.routes.js'
import cooperativasRoutes  from './routes/cooperativas.routes.js'
import lotesRoutes         from './routes/lotes.routes.js'
import cargasRoutes        from './routes/cargas.routes.js'
import liquidacionesRoutes from './routes/liquidaciones.routes.js'

dotenv.config()

const app  = express()
const PORT = process.env.PORT || 3000

// ── Middlewares ──────────────────────────────
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3001',
  credentials: true,
}))
app.use(express.json())
app.use(cookieParser())
app.use(morgan('dev'))

// ── Rutas ────────────────────────────────────
app.use('/api/auth',          authRoutes)
app.use('/api/empresas',      empresasRoutes)
app.use('/api/invitaciones',  invitacionesRoutes)
app.use('/api/cooperativas',  cooperativasRoutes)
app.use('/api/lotes',         lotesRoutes)
app.use('/api/cargas',        cargasRoutes)
app.use('/api/liquidaciones', liquidacionesRoutes)

// ── Health check ─────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// ── Error handler global ─────────────────────
app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(err.status || 500).json({
    ok:      false,
    message: err.message || 'Error interno del servidor',
  })
})

app.listen(PORT, () => {
  console.log(`🚀 API corriendo en http://localhost:${PORT}`)
})
