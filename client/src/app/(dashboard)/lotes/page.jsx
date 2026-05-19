'use client'
import { useState, useEffect } from 'react'
import {
  IconPackage, IconPlus, IconX, IconCalendar,
  IconFileDescription, IconChevronRight,
} from '@tabler/icons-react'
import Topbar from '@/components/layout/Topbar'
import { Button, Card, CardHeader, Pill, Spinner } from '@/components/ui'
import useAuthStore from '@/store/useAuthStore'
import api from '@/lib/api'
import { useRouter } from 'next/navigation'

// ── Modal crear lote ─────────────────────────
function ModalCrearLote({ onClose, onCreado, empresaId }) {
  const [form,     setForm]     = useState({ codigo: '', descripcion: '', fechaInicio: '', fechaFin: '' })
  const [error,    setError]    = useState('')
  const [cargando, setCargando] = useState(false)

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setCargando(true)
    try {
      await api.post('/lotes', { ...form, empresaId })
      onCreado()
      onClose()
    } catch (err) {
      setError(err.response?.data?.message || 'Error al crear el lote')
    } finally {
      setCargando(false)
    }
  }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: 20 }}>
      <div style={{ background: '#0D2E1B', border: '0.5px solid rgba(31,107,79,0.3)', borderRadius: 14, padding: 28, width: '100%', maxWidth: 440 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <h2 style={{ fontSize: 15, fontWeight: 500, color: '#e8e6e0', margin: 0 }}>Nuevo lote</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.3)', display: 'flex' }}>
            <IconX size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Field label="Código *" placeholder="Ej: HM-01" value={form.codigo} onChange={set('codigo')} required />
          <Field label="Descripción" placeholder="Descripción del lote (opcional)" value={form.descripcion} onChange={set('descripcion')} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <Field label="Fecha inicio" type="date" value={form.fechaInicio} onChange={set('fechaInicio')} />
            <Field label="Fecha fin" type="date" value={form.fechaFin} onChange={set('fechaFin')} />
          </div>

          {error && (
            <div style={{ padding: '10px 14px', background: 'var(--danger-bg)', border: '0.5px solid var(--danger)', borderRadius: 8, fontSize: 13, color: 'var(--danger)' }}>
              {error}
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
            <Button variant="default" onClick={onClose} style={{ flex: 1, justifyContent: 'center' }}>Cancelar</Button>
            <Button variant="primary" type="submit" disabled={cargando} style={{ flex: 1, justifyContent: 'center' }}>
              {cargando ? 'Creando...' : 'Crear lote'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── Field helper ─────────────────────────────
function Field({ label, value, onChange, placeholder, type = 'text', required }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label style={{ fontSize: 11, fontWeight: 500, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
        {label}
      </label>
      <input type={type} value={value} onChange={onChange} placeholder={placeholder} required={required} />
    </div>
  )
}

// ── Página principal ─────────────────────────
export default function LotesPage() {
  const { empresaActiva, esAdmin } = useAuthStore()
  const router   = useRouter()
  const [lotes,   setLotes]   = useState([])
  const [cargando, setCargando] = useState(true)
  const [modal,   setModal]   = useState(false)
  const [filtro,  setFiltro]  = useState('TODOS')

  useEffect(() => {
    if (empresaActiva?.id) fetchLotes()
  }, [empresaActiva])

  const fetchLotes = async () => {
    setCargando(true)
    try {
      const { data } = await api.get(`/lotes/${empresaActiva.id}`)
      setLotes(data.lotes)
    } catch (err) {
      console.error(err)
    } finally {
      setCargando(false)
    }
  }

  const cambiarEstado = async (loteId, estado) => {
    try {
      await api.patch(`/lotes/${loteId}/estado`, { estado, empresaId: empresaActiva.id })
      fetchLotes()
    } catch (err) {
      console.error(err)
    }
  }

  const lotesFiltrados = filtro === 'TODOS' ? lotes : lotes.filter(l => l.estado === filtro)

  const fmt = (fecha) => fecha ? new Date(fecha).toLocaleDateString('es-BO') : '—'

  return (
    <>
      <Topbar
        titulo="Lotes"
        subtitulo={`${lotes.length} lotes · ${empresaActiva?.nombre}`}
        acciones={
          esAdmin() && (
            <Button variant="primary" onClick={() => setModal(true)}>
              <IconPlus size={14} /> Nuevo lote
            </Button>
          )
        }
      />

      <div style={{ flex: 1, overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>

        {/* Filtros */}
        <div style={{ display: 'flex', gap: 8 }}>
          {['TODOS', 'ABIERTO', 'CERRADO', 'LIQUIDADO'].map(f => (
            <button key={f} onClick={() => setFiltro(f)} style={{
              padding: '6px 14px', fontSize: 12, borderRadius: 8, cursor: 'pointer',
              fontFamily: 'inherit', border: '0.5px solid',
              borderColor: filtro === f ? 'var(--accent)' : 'rgba(31,107,79,0.2)',
              background:  filtro === f ? 'rgba(31,107,79,0.15)' : 'transparent',
              color:       filtro === f ? 'var(--accent-light)' : 'var(--text-secondary)',
            }}>
              {f === 'TODOS' ? 'Todos' : f.charAt(0) + f.slice(1).toLowerCase()}
            </button>
          ))}
        </div>

        {/* Lista */}
        <Card>
          <CardHeader title="Lotes de liquidación" icon={IconPackage} />
          {cargando ? <Spinner /> : lotesFiltrados.length === 0 ? (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
              {filtro === 'TODOS' ? 'No hay lotes aún. Crea el primero.' : `No hay lotes con estado ${filtro}.`}
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Descripción</th>
                  <th>Fecha inicio</th>
                  <th>Fecha fin</th>
                  <th>Cargas</th>
                  <th>Estado</th>
                  {esAdmin() && <th>Acciones</th>}
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {lotesFiltrados.map(lote => (
                  <tr key={lote.id} style={{ cursor: 'pointer' }} onClick={() => router.push(`/cargas?loteId=${lote.id}&codigo=${lote.codigo}`)}>
                    <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{lote.codigo}</td>
                    <td>{lote.descripcion || '—'}</td>
                    <td>{fmt(lote.fechaInicio)}</td>
                    <td>{fmt(lote.fechaFin)}</td>
                    <td style={{ fontVariantNumeric: 'tabular-nums' }}>{lote._count?.cargas ?? 0}</td>
                    <td><Pill label={lote.estado} /></td>
                    {esAdmin() && (
                      <td onClick={e => e.stopPropagation()}>
                        <select
                          value={lote.estado}
                          onChange={e => cambiarEstado(lote.id, e.target.value)}
                          style={{ padding: '4px 8px', fontSize: 11, width: 'auto', borderRadius: 6 }}
                        >
                          <option value="ABIERTO">Abierto</option>
                          <option value="CERRADO">Cerrado</option>
                          <option value="LIQUIDADO">Liquidado</option>
                        </select>
                      </td>
                    )}
                    <td style={{ color: 'var(--accent)', textAlign: 'right' }}>
                      <IconChevronRight size={15} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>

        {/* Resumen */}
        {lotes.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
            {[
              { label: 'Abiertos',   valor: lotes.filter(l => l.estado === 'ABIERTO').length,   color: 'var(--pill-open-txt)' },
              { label: 'Cerrados',   valor: lotes.filter(l => l.estado === 'CERRADO').length,   color: 'var(--text-muted)'    },
              { label: 'Liquidados', valor: lotes.filter(l => l.estado === 'LIQUIDADO').length, color: 'var(--accent)'        },
            ].map(({ label, valor, color }) => (
              <div key={label} style={{ background: 'var(--bg-card)', border: '0.5px solid var(--border)', borderRadius: 10, padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{label}</span>
                <span style={{ fontSize: 20, fontWeight: 500, color }}>{valor}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {modal && (
        <ModalCrearLote
          empresaId={empresaActiva.id}
          onClose={() => setModal(false)}
          onCreado={fetchLotes}
        />
      )}
    </>
  )
}