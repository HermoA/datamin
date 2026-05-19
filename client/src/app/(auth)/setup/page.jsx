'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { IconMountain, IconBuilding, IconTicket, IconArrowRight, IconPlus } from '@tabler/icons-react'
import useAuthStore from '@/store/useAuthStore'
import api from '@/lib/api'

export default function SetupPage() {
  const router = useRouter()
  const { usuario, setEmpresaActiva, verificarSesion } = useAuthStore()

  const [modo,     setModo]     = useState(null)   // 'crear' | 'unirse'
  const [cargando, setCargando] = useState(false)
  const [error,    setError]    = useState('')

  // ── Crear empresa ─────────────────────────
  const [formEmpresa, setFormEmpresa] = useState({ nombre: '', nit: '', direccion: '' })

  const handleCrear = async (e) => {
    e.preventDefault()
    setError('')
    setCargando(true)
    try {
      const { data } = await api.post('/empresas', formEmpresa)
      await verificarSesion()
      setEmpresaActiva({ ...data.empresa, rol: 'PROPIETARIO', esPropietario: true })
      router.push('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Error al crear la empresa')
    } finally {
      setCargando(false)
    }
  }

  // ── Unirse con código ─────────────────────
  const [codigo,    setCodigo]    = useState('')
  const [preview,   setPreview]   = useState(null)  // datos de la invitación

  const verificarCodigo = async () => {
    if (!codigo.trim()) return
    setError('')
    setCargando(true)
    try {
      const { data } = await api.get(`/invitaciones/verificar/${codigo.trim()}`)
      setPreview(data.invitacion)
    } catch (err) {
      setError(err.response?.data?.message || 'Código inválido o expirado')
      setPreview(null)
    } finally {
      setCargando(false)
    }
  }

  const handleUnirse = async () => {
    setError('')
    setCargando(true)
    try {
      // Usar el código — el backend lo procesa al hacer update de la membresía
      await api.post('/invitaciones/usar', { codigo: codigo.trim(), usuarioId: usuario.id })
      await verificarSesion()
      router.push('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Error al unirse a la empresa')
    } finally {
      setCargando(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh', background: '#111111',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
    }}>
      <div style={{ width: '100%', maxWidth: 480 }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 52, height: 52, background: '#1F6B4F', borderRadius: 14,
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14,
          }}>
            <IconMountain size={26} color="#a8d5c2" />
          </div>
          <h1 style={{ fontSize: 20, fontWeight: 500, color: '#e8e6e0', margin: 0 }}>
            Bienvenido, {usuario?.nombre?.split(' ')[0]}
          </h1>
          <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.3)', marginTop: 6 }}>
            Para continuar necesitas crear una empresa o unirte a una existente
          </p>
        </div>

        {/* Selección de modo */}
        {!modo && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <button onClick={() => setModo('crear')} style={{
              background: '#0D2E1B', border: '0.5px solid rgba(31,107,79,0.25)',
              borderRadius: 14, padding: '28px 20px', cursor: 'pointer',
              textAlign: 'center', transition: 'border-color 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.borderColor = '#1F6B4F'}
            onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(31,107,79,0.25)'}
            >
              <div style={{ width: 44, height: 44, background: 'rgba(31,107,79,0.15)', borderRadius: 10, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
                <IconBuilding size={22} color="#1F6B4F" />
              </div>
              <div style={{ fontSize: 14, fontWeight: 500, color: '#e8e6e0', marginBottom: 6 }}>
                Crear empresa
              </div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)', lineHeight: 1.4 }}>
                Registra tu empresa y empieza a gestionar liquidaciones
              </div>
            </button>

            <button onClick={() => setModo('unirse')} style={{
              background: '#0D2E1B', border: '0.5px solid rgba(31,107,79,0.25)',
              borderRadius: 14, padding: '28px 20px', cursor: 'pointer',
              textAlign: 'center', transition: 'border-color 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.borderColor = '#1F6B4F'}
            onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(31,107,79,0.25)'}
            >
              <div style={{ width: 44, height: 44, background: 'rgba(31,107,79,0.15)', borderRadius: 10, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
                <IconTicket size={22} color="#1F6B4F" />
              </div>
              <div style={{ fontSize: 14, fontWeight: 500, color: '#e8e6e0', marginBottom: 6 }}>
                Unirse con código
              </div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)', lineHeight: 1.4 }}>
                Ingresa el código que te compartió el administrador
              </div>
            </button>
          </div>
        )}

        {/* Formulario crear empresa */}
        {modo === 'crear' && (
          <div style={{ background: '#0D2E1B', border: '0.5px solid rgba(31,107,79,0.25)', borderRadius: 14, padding: 28 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
              <button onClick={() => { setModo(null); setError('') }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.3)', fontSize: 20, lineHeight: 1, padding: 0 }}>←</button>
              <h2 style={{ fontSize: 15, fontWeight: 500, color: '#e8e6e0', margin: 0 }}>Crear empresa</h2>
            </div>

            <form onSubmit={handleCrear} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <label style={{ fontSize: 11, fontWeight: 500, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Nombre de la empresa *
                </label>
                <input
                  value={formEmpresa.nombre}
                  onChange={e => setFormEmpresa(f => ({ ...f, nombre: e.target.value }))}
                  placeholder="Ej: Electron Metals S.R.L."
                  required
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <label style={{ fontSize: 11, fontWeight: 500, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  NIT <span style={{ color: 'rgba(255,255,255,0.2)', fontWeight: 400 }}>(opcional)</span>
                </label>
                <input
                  value={formEmpresa.nit}
                  onChange={e => setFormEmpresa(f => ({ ...f, nit: e.target.value }))}
                  placeholder="Ej: 12345678"
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <label style={{ fontSize: 11, fontWeight: 500, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Dirección <span style={{ color: 'rgba(255,255,255,0.2)', fontWeight: 400 }}>(opcional)</span>
                </label>
                <input
                  value={formEmpresa.direccion}
                  onChange={e => setFormEmpresa(f => ({ ...f, direccion: e.target.value }))}
                  placeholder="Ej: Potosí, Bolivia"
                />
              </div>

              {error && (
                <div style={{ padding: '10px 14px', background: 'var(--danger-bg)', border: '0.5px solid var(--danger)', borderRadius: 8, fontSize: 13, color: 'var(--danger)' }}>
                  {error}
                </div>
              )}

              <button type="submit" disabled={cargando} style={{
                marginTop: 4, padding: '10px 0',
                background: cargando ? 'rgba(31,107,79,0.5)' : '#1F6B4F',
                border: 'none', borderRadius: 8, color: '#e8f5f0',
                fontSize: 14, fontWeight: 500, cursor: cargando ? 'not-allowed' : 'pointer',
                fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              }}>
                <IconPlus size={16} />
                {cargando ? 'Creando...' : 'Crear empresa'}
              </button>
            </form>
          </div>
        )}

        {/* Formulario unirse con código */}
        {modo === 'unirse' && (
          <div style={{ background: '#0D2E1B', border: '0.5px solid rgba(31,107,79,0.25)', borderRadius: 14, padding: 28 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
              <button onClick={() => { setModo(null); setError(''); setPreview(null); setCodigo('') }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.3)', fontSize: 20, lineHeight: 1, padding: 0 }}>←</button>
              <h2 style={{ fontSize: 15, fontWeight: 500, color: '#e8e6e0', margin: 0 }}>Unirse con código</h2>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <label style={{ fontSize: 11, fontWeight: 500, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Código de invitación
                </label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    value={codigo}
                    onChange={e => { setCodigo(e.target.value.toUpperCase()); setPreview(null); setError('') }}
                    placeholder="Ej: A3K9XZ2F1B"
                    style={{ flex: 1 }}
                  />
                  <button type="button" onClick={verificarCodigo} disabled={!codigo.trim() || cargando} style={{
                    padding: '9px 16px', background: 'rgba(31,107,79,0.2)',
                    border: '0.5px solid rgba(31,107,79,0.4)', borderRadius: 8,
                    color: '#a8d5c2', fontSize: 13, cursor: 'pointer', fontFamily: 'inherit',
                    whiteSpace: 'nowrap',
                  }}>
                    Verificar
                  </button>
                </div>
              </div>

              {/* Preview de la empresa */}
              {preview && (
                <div style={{ padding: '14px 16px', background: 'rgba(31,107,79,0.08)', border: '0.5px solid rgba(31,107,79,0.3)', borderRadius: 10 }}>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Invitación válida</div>
                  <div style={{ fontSize: 15, fontWeight: 500, color: '#e8e6e0' }}>{preview.empresa.nombre}</div>
                  <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', marginTop: 4 }}>
                    Rol asignado: <span style={{ color: '#a8d5c2', fontWeight: 500 }}>{preview.rol}</span>
                  </div>
                </div>
              )}

              {error && (
                <div style={{ padding: '10px 14px', background: 'var(--danger-bg)', border: '0.5px solid var(--danger)', borderRadius: 8, fontSize: 13, color: 'var(--danger)' }}>
                  {error}
                </div>
              )}

              {preview && (
                <button onClick={handleUnirse} disabled={cargando} style={{
                  padding: '10px 0', background: cargando ? 'rgba(31,107,79,0.5)' : '#1F6B4F',
                  border: 'none', borderRadius: 8, color: '#e8f5f0',
                  fontSize: 14, fontWeight: 500, cursor: cargando ? 'not-allowed' : 'pointer',
                  fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                }}>
                  <IconArrowRight size={16} />
                  {cargando ? 'Uniéndose...' : `Unirse a ${preview.empresa.nombre}`}
                </button>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  )
}