'use client'

export default function Topbar({ titulo, subtitulo, acciones }) {
  return (
    <div style={{
      background:    'var(--bg-topbar)',
      borderBottom:  '0.5px solid var(--border)',
      padding:       '14px 24px',
      display:       'flex',
      alignItems:    'center',
      justifyContent:'space-between',
      flexShrink:    0,
    }}>
      <div>
        <div style={{ fontSize: 15, fontWeight: 500, color: 'var(--text-primary)' }}>
          {titulo}
        </div>
        {subtitulo && (
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
            {subtitulo}
          </div>
        )}
      </div>
      {acciones && (
        <div style={{ display: 'flex', gap: 8 }}>
          {acciones}
        </div>
      )}
    </div>
  )
}
