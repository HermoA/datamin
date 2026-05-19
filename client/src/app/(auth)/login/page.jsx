'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { IconMountain, IconMail, IconLock, IconEye, IconEyeOff } from '@tabler/icons-react'
import useAuthStore from '@/store/useAuthStore'

export default function LoginPage() {
  const router   = useRouter()
  const { login } = useAuthStore()

  const [form,     setForm]     = useState({ email: '', password: '' })
  const [verPass,  setVerPass]  = useState(false)
  const [error,    setError]    = useState('')
  const [cargando, setCargando] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setCargando(true)
    try {
      await login(form.email, form.password)
      router.push('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Credenciales incorrectas')
    } finally {
      setCargando(false)
    }
  }

  return (
    <div style={{
      minHeight:      '100vh',
      background:     '#111111',
      display:        'flex',
      alignItems:     'center',
      justifyContent: 'center',
      padding:        20,
    }}>
      <div style={{ width: '100%', maxWidth: 380 }}>

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 52, height: 52, background: '#1F6B4F',
            borderRadius: 14, display: 'inline-flex',
            alignItems: 'center', justifyContent: 'center',
            marginBottom: 14,
          }}>
            <IconMountain size={26} color="#a8d5c2" />
          </div>
          <h1 style={{ fontSize: 20, fontWeight: 500, color: '#e8e6e0', margin: 0 }}>
            Electron Metals
          </h1>
          <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.3)', marginTop: 4 }}>
            Sistema de liquidaciones mineras
          </p>
        </div>

        {/* Card */}
        <div style={{
          background:   '#0D2E1B',
          border:       '0.5px solid rgba(31,107,79,0.25)',
          borderRadius: 14,
          padding:      28,
        }}>
          <h2 style={{ fontSize: 15, fontWeight: 500, color: '#e8e6e0', marginBottom: 20 }}>
            Iniciar sesión
          </h2>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

            {/* Email */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontSize: 11, fontWeight: 500, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Email
              </label>
              <div style={{ position: 'relative' }}>
                <IconMail size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.25)' }} />
                <input
                  type="email"
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  placeholder="tu@email.com"
                  required
                  style={{ paddingLeft: 36 }}
                />
              </div>
            </div>

            {/* Password */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontSize: 11, fontWeight: 500, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Contraseña
              </label>
              <div style={{ position: 'relative' }}>
                <IconLock size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.25)' }} />
                <input
                  type={verPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  placeholder="••••••••"
                  required
                  style={{ paddingLeft: 36, paddingRight: 36 }}
                />
                <button type="button" onClick={() => setVerPass(v => !v)} style={{
                  position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.25)', display: 'flex',
                }}>
                  {verPass ? <IconEyeOff size={15} /> : <IconEye size={15} />}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div style={{ padding: '10px 14px', background: 'var(--danger-bg)', border: '0.5px solid var(--danger)', borderRadius: 8, fontSize: 13, color: 'var(--danger)' }}>
                {error}
              </div>
            )}

            {/* Submit */}
            <button type="submit" disabled={cargando} style={{
              marginTop:   4,
              padding:     '10px 0',
              background:  cargando ? 'rgba(31,107,79,0.5)' : '#1F6B4F',
              border:      'none',
              borderRadius:8,
              color:       '#e8f5f0',
              fontSize:    14,
              fontWeight:  500,
              cursor:      cargando ? 'not-allowed' : 'pointer',
              fontFamily:  'inherit',
              transition:  'background 0.15s',
            }}>
              {cargando ? 'Ingresando...' : 'Ingresar'}
            </button>
          </form>

          {/* Link registro */}
          <p style={{ marginTop: 20, textAlign: 'center', fontSize: 13, color: 'rgba(255,255,255,0.3)' }}>
            ¿No tienes cuenta?{' '}
            <a href="/register" style={{ color: '#a8d5c2', textDecoration: 'none' }}>
              Regístrate
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}
