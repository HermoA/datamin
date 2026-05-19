'use client'

// ── Button ───────────────────────────────────
export function Button({ children, variant = 'default', onClick, type = 'button', disabled, style }) {
  const base = {
    display:     'inline-flex',
    alignItems:  'center',
    gap:         6,
    padding:     '8px 16px',
    fontSize:    12,
    fontFamily:  'inherit',
    fontWeight:  500,
    borderRadius:8,
    border:      '0.5px solid',
    cursor:      disabled ? 'not-allowed' : 'pointer',
    opacity:     disabled ? 0.5 : 1,
    transition:  'all 0.15s',
    whiteSpace:  'nowrap',
  }

  const variants = {
    default: {
      background:  'transparent',
      borderColor: 'rgba(31,107,79,0.4)',
      color:       'var(--text-secondary)',
    },
    primary: {
      background:  'var(--accent)',
      borderColor: 'var(--accent)',
      color:       '#e8f5f0',
    },
    danger: {
      background:  'var(--danger-bg)',
      borderColor: 'var(--danger)',
      color:       'var(--danger)',
    },
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{ ...base, ...variants[variant], ...style }}
    >
      {children}
    </button>
  )
}

// ── Card ─────────────────────────────────────
export function Card({ children, style }) {
  return (
    <div style={{
      background:   'var(--bg-card)',
      border:       '0.5px solid var(--border)',
      borderRadius: 10,
      overflow:     'hidden',
      ...style,
    }}>
      {children}
    </div>
  )
}

export function CardHeader({ title, icon: Icon, action }) {
  return (
    <div style={{
      padding:      '12px 16px',
      borderBottom: '0.5px solid var(--border)',
      display:      'flex',
      alignItems:   'center',
      justifyContent:'space-between',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 500, color: 'var(--accent-light)' }}>
        {Icon && <Icon size={15} color="var(--accent)" />}
        {title}
      </div>
      {action}
    </div>
  )
}

// ── Pill ─────────────────────────────────────
const PILL_STYLES = {
  ABIERTO:    { bg: 'var(--pill-open-bg)',  color: 'var(--pill-open-txt)' },
  LIQUIDADO:  { bg: 'var(--pill-liq-bg)',   color: 'var(--pill-liq-txt)'  },
  CERRADO:    { bg: 'rgba(255,255,255,0.06)', color: 'var(--text-muted)'  },
  Pendiente:  { bg: 'var(--pill-pend-bg)',  color: 'var(--pill-pend-txt)' },
  Liquidado:  { bg: 'var(--pill-liq-bg)',   color: 'var(--pill-liq-txt)'  },
}

export function Pill({ label }) {
  const s = PILL_STYLES[label] || PILL_STYLES['Pendiente']
  return (
    <span style={{
      fontSize:    10,
      padding:     '2px 8px',
      borderRadius:10,
      fontWeight:  500,
      background:  s.bg,
      color:       s.color,
      whiteSpace:  'nowrap',
    }}>
      {label}
    </span>
  )
}

// ── MetricCard ───────────────────────────────
export function MetricCard({ icon: Icon, label, value, sub, subPositive }) {
  return (
    <div style={{
      background:   'var(--bg-card)',
      border:       '0.5px solid var(--border)',
      borderRadius: 10,
      padding:      '14px 16px',
    }}>
      <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
        {Icon && <Icon size={14} color="var(--accent)" />}
        {label}
      </div>
      <div style={{ fontSize: 21, fontWeight: 500, color: 'var(--text-primary)', fontVariantNumeric: 'tabular-nums' }}>
        {value}
      </div>
      {sub && (
        <div style={{ fontSize: 11, marginTop: 4, color: subPositive ? 'var(--accent)' : 'var(--text-muted)' }}>
          {sub}
        </div>
      )}
    </div>
  )
}

// ── Input ────────────────────────────────────
export function Input({ label, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {label && (
        <label style={{ fontSize: 11, fontWeight: 500, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          {label}
        </label>
      )}
      <input {...props} />
    </div>
  )
}

// ── Spinner ──────────────────────────────────
export function Spinner() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: 32 }}>
      <div style={{
        width: 24, height: 24, borderRadius: '50%',
        border: '2px solid var(--border)',
        borderTopColor: 'var(--accent)',
        animation: 'spin 0.7s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
