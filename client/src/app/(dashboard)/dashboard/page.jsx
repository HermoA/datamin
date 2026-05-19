'use client'
import { useEffect, useState } from 'react'
import { IconPackage, IconTruck, IconScale, IconCash, IconPlus, IconReceipt } from '@tabler/icons-react'
import Topbar from '@/components/layout/Topbar'
import { Button, Card, CardHeader, MetricCard, Pill, Spinner } from '@/components/ui'
import useAuthStore from '@/store/useAuthStore'
import api from '@/lib/api'

function fmtNum(n) {
  if (!n) return '—'
  return Number(n).toLocaleString('es-BO', { minimumFractionDigits: 0, maximumFractionDigits: 2 })
}

export default function DashboardPage() {
  const { empresaActiva } = useAuthStore()
  const [lotes,   setLotes]   = useState([])
  const [cargando, setCargando] = useState(true)
  const [stats,   setStats]   = useState({ lotes: 0, cargas: 0, pesoNeto: 0, liquido: 0 })

  useEffect(() => {
    if (!empresaActiva?.id) return
    fetchData()
  }, [empresaActiva])

  const fetchData = async () => {
    setCargando(true)
    try {
      const { data } = await api.get(`/lotes/${empresaActiva.id}`)
      setLotes(data.lotes)

      // Calcular métricas desde los lotes
      const totalLotes  = data.lotes.length
      const totalCargas = data.lotes.reduce((s, l) => s + (l._count?.cargas || 0), 0)
      setStats({ lotes: totalLotes, cargas: totalCargas, pesoNeto: 0, liquido: 0 })
    } catch (err) {
      console.error(err)
    } finally {
      setCargando(false)
    }
  }

  const mes = new Date().toLocaleString('es-BO', { month: 'long', year: 'numeric' })

  return (
    <>
      <Topbar
        titulo="Dashboard"
        subtitulo={`${mes} · ${empresaActiva?.nombre || ''}`}
        acciones={
          <Button variant="primary" onClick={() => window.location.href = '/lotes'}>
            <IconPlus size={14} /> Nuevo lote
          </Button>
        }
      />

      <div style={{ flex: 1, overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>

        {/* Métricas */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
          <MetricCard icon={IconPackage} label="Lotes"       value={stats.lotes}  sub={`${lotes.filter(l => l.estado === 'ABIERTO').length} abiertos`} />
          <MetricCard icon={IconTruck}   label="Cargas"      value={stats.cargas} sub="Total registradas" />
          <MetricCard icon={IconScale}   label="Peso neto"   value="—"            sub="Registra cargas" />
          <MetricCard icon={IconCash}    label="Líquido Bs." value="—"            sub="Registra liquidaciones" />
        </div>

        {/* Lotes */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <Card>
            <CardHeader
              title="Lotes"
              icon={IconPackage}
              action={<a href="/lotes" style={{ fontSize: 11, color: 'var(--accent)', textDecoration: 'none' }}>Ver todos</a>}
            />
            {cargando ? <Spinner /> : (
              <div>
                {lotes.length === 0 ? (
                  <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                    No hay lotes aún
                  </div>
                ) : lotes.slice(0, 5).map(lote => (
                  <div key={lote.id} style={{ padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 12, borderBottom: '0.5px solid var(--border-soft)' }}>
                    <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-primary)', width: 60 }}>{lote.codigo}</div>
                    <div style={{ flex: 1, height: 3, background: 'rgba(31,107,79,0.15)', borderRadius: 2 }}>
                      <div style={{ height: 3, borderRadius: 2, background: 'var(--accent)', width: `${Math.min(100, (lote._count?.cargas || 0) * 10)}%` }} />
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', minWidth: 60, textAlign: 'right' }}>
                      {lote._count?.cargas || 0} cargas
                    </div>
                    <Pill label={lote.estado} />
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card>
            <CardHeader title="Acciones rápidas" icon={IconReceipt} />
            <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { label: 'Crear nuevo lote',       href: '/lotes',         desc: 'Abre un nuevo período de liquidaciones' },
                { label: 'Registrar carga',         href: '/cargas',        desc: 'Agrega una carga a un lote existente'  },
                { label: 'Liquidar carga',          href: '/liquidaciones', desc: 'Completa el formulario de liquidación' },
                { label: 'Ver retenciones',         href: '/retenciones',   desc: 'Cálculo quincenal por cooperativa'     },
              ].map(({ label, href, desc }) => (
                <a key={href} href={href} style={{
                  display: 'block', padding: '10px 14px',
                  background: 'rgba(31,107,79,0.06)', borderRadius: 8,
                  border: '0.5px solid var(--border-soft)', textDecoration: 'none',
                  transition: 'border-color 0.15s',
                }}>
                  <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>{label}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{desc}</div>
                </a>
              ))}
            </div>
          </Card>
        </div>

      </div>
    </>
  )
}
