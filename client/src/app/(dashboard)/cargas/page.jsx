'use client'
import { useState, useEffect, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import {
  IconTruck, IconPlus, IconX, IconChevronRight,
  IconArrowLeft, IconReceipt,
} from '@tabler/icons-react'
import Topbar from '@/components/layout/Topbar'
import { Button, Card, CardHeader, Pill, Spinner } from '@/components/ui'
import useAuthStore from '@/store/useAuthStore'
import api from '@/lib/api'

// ── Field helper ─────────────────────────────
function Field({ label, value, onChange, placeholder, type = 'text', required, step, suffix }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label style={{ fontSize: 11, fontWeight: 500, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
        {label}
      </label>
      <div style={{ position: 'relative' }}>
        <input type={type} value={value} onChange={onChange} placeholder={placeholder}
          required={required} step={step}
          style={{ paddingRight: suffix ? 40 : 12 }}
        />
        {suffix && (
          <span style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', fontSize: 12, color: 'rgba(255,255,255,0.3)' }}>
            {suffix}
          </span>
        )}
      </div>
    </div>
  )
}

// ── Modal crear carga ────────────────────────
function ModalCrearCarga({ onClose, onCreada, loteId, empresaId, cooperativas }) {
  const [form, setForm] = useState({
    numeroBoleta: '', nombreProveedor: '', cooperativaId: '',
    fechaCompra: '', fechaLiquidacion: '', tipoMineral: 'Mineral de complejo Zn-Ag',
    pesoBrutoKg: '', humedadPct: '', tipoCambio: '7',
  })
  const [error,    setError]    = useState('')
  const [cargando, setCargando] = useState(false)

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setCargando(true)
    try {
      await api.post('/cargas', {
        loteId,
        empresaId,
        cooperativaId:    form.cooperativaId    || undefined,
        numeroBoleta:     form.numeroBoleta     || undefined,
        nombreProveedor:  form.nombreProveedor  || undefined,
        fechaCompra:      form.fechaCompra      || undefined,
        fechaLiquidacion: form.fechaLiquidacion || undefined,
        tipoMineral:      form.tipoMineral,
        pesoBrutoKg:      Number(form.pesoBrutoKg),
        humedadPct:       Number(form.humedadPct) / 100,
        tipoCambio:       Number(form.tipoCambio),
      })
      onCreada()
      onClose()
    } catch (err) {
      setError(err.response?.data?.message || 'Error al crear la carga')
    } finally {
      setCargando(false)
    }
  }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: 20 }}>
      <div style={{ background: '#0D2E1B', border: '0.5px solid rgba(31,107,79,0.3)', borderRadius: 14, padding: 28, width: '100%', maxWidth: 520, maxHeight: '90vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <h2 style={{ fontSize: 15, fontWeight: 500, color: '#e8e6e0', margin: 0 }}>Nueva carga</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.3)', display: 'flex' }}>
            <IconX size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

          {/* Sección proveedor */}
          <div style={{ fontSize: 11, color: 'var(--accent-light)', textTransform: 'uppercase', letterSpacing: '0.08em', borderBottom: '0.5px solid var(--border-soft)', paddingBottom: 6 }}>
            Proveedor
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <Field label="N° boleta" value={form.numeroBoleta} onChange={set('numeroBoleta')} placeholder="BOL-001" />
            <Field label="Nombre proveedor" value={form.nombreProveedor} onChange={set('nombreProveedor')} placeholder="Juan Quispe" />
          </div>

          {/* Cooperativa */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={{ fontSize: 11, fontWeight: 500, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Cooperativa
            </label>
            <select value={form.cooperativaId} onChange={set('cooperativaId')}>
              <option value="">Sin cooperativa</option>
              {cooperativas.map(c => (
                <option key={c.id} value={c.id}>{c.nombre}</option>
              ))}
            </select>
          </div>

          {/* Fechas */}
          <div style={{ fontSize: 11, color: 'var(--accent-light)', textTransform: 'uppercase', letterSpacing: '0.08em', borderBottom: '0.5px solid var(--border-soft)', paddingBottom: 6 }}>
            Fechas
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <Field label="Fecha compra" type="date" value={form.fechaCompra} onChange={set('fechaCompra')} />
            <Field label="Fecha liquidación" type="date" value={form.fechaLiquidacion} onChange={set('fechaLiquidacion')} />
          </div>

          {/* Mineral y peso */}
          <div style={{ fontSize: 11, color: 'var(--accent-light)', textTransform: 'uppercase', letterSpacing: '0.08em', borderBottom: '0.5px solid var(--border-soft)', paddingBottom: 6 }}>
            Mineral y peso
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={{ fontSize: 11, fontWeight: 500, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Tipo de mineral
            </label>
            <select value={form.tipoMineral} onChange={set('tipoMineral')}>
              <option>Mineral de complejo Zn-Ag</option>
              <option>Estaño</option>
              <option>Plomo</option>
              <option>Oro</option>
              <option>Otro</option>
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
            <Field label="Peso bruto" type="number" value={form.pesoBrutoKg} onChange={set('pesoBrutoKg')}
              placeholder="15000" required step="0.001" suffix="kg" />
            <Field label="Humedad" type="number" value={form.humedadPct} onChange={set('humedadPct')}
              placeholder="5.0" required step="0.01" suffix="%" />
            <Field label="Tipo cambio" type="number" value={form.tipoCambio} onChange={set('tipoCambio')}
              placeholder="7" required step="0.0001" suffix="Bs." />
          </div>

          {/* Peso neto calculado */}
          {form.pesoBrutoKg && form.humedadPct && (
            <div style={{ padding: '10px 14px', background: 'rgba(31,107,79,0.08)', border: '0.5px solid rgba(31,107,79,0.2)', borderRadius: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Peso neto calculado</span>
              <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--accent-light)', fontVariantNumeric: 'tabular-nums' }}>
                {(Number(form.pesoBrutoKg) * (1 - Number(form.humedadPct) / 100)).toLocaleString('es-BO', { maximumFractionDigits: 3 })} kg
              </span>
            </div>
          )}

          {error && (
            <div style={{ padding: '10px 14px', background: 'var(--danger-bg)', border: '0.5px solid var(--danger)', borderRadius: 8, fontSize: 13, color: 'var(--danger)' }}>
              {error}
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
            <Button variant="default" onClick={onClose} style={{ flex: 1, justifyContent: 'center' }}>Cancelar</Button>
            <Button variant="primary" type="submit" disabled={cargando} style={{ flex: 1, justifyContent: 'center' }}>
              {cargando ? 'Guardando...' : 'Crear carga'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── Contenido principal ──────────────────────
function CargasContent() {
  const searchParams   = useSearchParams()
  const router         = useRouter()
  const { empresaActiva, puedeEditar } = useAuthStore()

  const loteId  = searchParams.get('loteId')
  const loteCodigo = searchParams.get('codigo') || 'Lote'

  const [cargas,        setCargas]        = useState([])
  const [cooperativas,  setCooperativas]  = useState([])
  const [cargando,      setCargando]      = useState(true)
  const [modal,         setModal]         = useState(false)

  useEffect(() => {
    if (loteId) fetchCargas()
    fetchCooperativas()
  }, [loteId])

  const fetchCargas = async () => {
    setCargando(true)
    try {
      const { data } = await api.get(`/cargas/lote/${loteId}`)
      setCargas(data.cargas)
    } catch (err) {
      console.error(err)
    } finally {
      setCargando(false)
    }
  }

  const fetchCooperativas = async () => {
    try {
      const { data } = await api.get('/cooperativas')
      setCooperativas(data.cooperativas)
    } catch (err) {
      console.error(err)
    }
  }

  const fmt    = (f) => f ? new Date(f).toLocaleDateString('es-BO') : '—'
  const fmtNum = (n) => n ? Number(n).toLocaleString('es-BO', { maximumFractionDigits: 2 }) : '—'

  return (
    <>
      <Topbar
        titulo={`Cargas — ${loteCodigo}`}
        subtitulo={`${cargas.length} cargas registradas`}
        acciones={
          <div style={{ display: 'flex', gap: 8 }}>
            <Button variant="default" onClick={() => router.push('/lotes')}>
              <IconArrowLeft size={14} /> Volver
            </Button>
            {puedeEditar() && loteId && (
              <Button variant="primary" onClick={() => setModal(true)}>
                <IconPlus size={14} /> Nueva carga
              </Button>
            )}
          </div>
        }
      />

      <div style={{ flex: 1, overflowY: 'auto', padding: 20 }}>
        {!loteId ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
            Selecciona un lote desde la página de <a href="/lotes" style={{ color: 'var(--accent-light)' }}>Lotes</a>
          </div>
        ) : (
          <Card>
            <CardHeader title={`Cargas del lote ${loteCodigo}`} icon={IconTruck} />
            {cargando ? <Spinner /> : cargas.length === 0 ? (
              <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                No hay cargas en este lote. Agrega la primera.
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Boleta</th>
                    <th>Proveedor</th>
                    <th>Cooperativa</th>
                    <th>F. Compra</th>
                    <th>Peso bruto</th>
                    <th>Humedad</th>
                    <th>Peso neto</th>
                    <th>Líquido Bs.</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {cargas.map(c => (
                    <tr key={c.id} style={{ cursor: 'pointer' }}
                      onClick={() => router.push(`/liquidaciones?cargaId=${c.id}&loteId=${loteId}&codigo=${loteCodigo}&numero=${c.numeroCarga}`)}>
                      <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{String(c.numeroCarga).padStart(3, '0')}</td>
                      <td>{c.numeroBoleta || '—'}</td>
                      <td>{c.nombreProveedor || '—'}</td>
                      <td>{c.cooperativa?.nombre || '—'}</td>
                      <td>{fmt(c.fechaCompra)}</td>
                      <td style={{ fontVariantNumeric: 'tabular-nums' }}>{fmtNum(c.pesoBrutoKg)} kg</td>
                      <td style={{ fontVariantNumeric: 'tabular-nums' }}>{(Number(c.humedadPct) * 100).toFixed(2)}%</td>
                      <td style={{ fontVariantNumeric: 'tabular-nums' }}>{fmtNum(c.pesoNetoKg)} kg</td>
                      <td style={{ color: c.liquidacion ? 'var(--accent-light)' : 'var(--text-muted)', fontVariantNumeric: 'tabular-nums', fontWeight: c.liquidacion ? 500 : 400 }}>
                        {c.liquidacion ? fmtNum(c.liquidacion.liquidoPagableBs) : <Pill label="Pendiente" />}
                      </td>
                      <td style={{ color: 'var(--accent)', textAlign: 'right' }}>
                        <IconChevronRight size={15} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>
        )}
      </div>

      {modal && (
        <ModalCrearCarga
          loteId={loteId}
          empresaId={empresaActiva?.id}
          cooperativas={cooperativas}
          onClose={() => setModal(false)}
          onCreada={fetchCargas}
        />
      )}
    </>
  )
}

// ── Export con Suspense ──────────────────────
export default function CargasPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <CargasContent />
    </Suspense>
  )
}