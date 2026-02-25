import { FLAG_STYLE } from '../utils'

export function FlagBadge({ flag }) {
  const s = FLAG_STYLE[flag] || FLAG_STYLE['ACK']
  return (
    <span style={{
      display: 'inline-block',
      padding: '1px 5px',
      borderRadius: 3,
      fontSize: 8.5,
      fontWeight: 700,
      marginRight: 3,
      letterSpacing: '0.04em',
      background: s.bg,
      color: s.color,
      border: `1px solid ${s.border}`,
      flexShrink: 0,
    }}>
      {flag}
    </span>
  )
}

export function StatusBadge({ code }) {
  const color = !code ? '#6b7280'
    : code < 300 ? '#4ade80'
    : code < 400 ? '#fbbf24'
    : '#f87171'
  const bg = !code ? 'rgba(107,114,128,.15)'
    : code < 300 ? 'rgba(74,222,128,.15)'
    : code < 400 ? 'rgba(251,191,36,.15)'
    : 'rgba(248,113,113,.15)'
  return (
    <span style={{
      display: 'inline-block', padding: '1px 5px', borderRadius: 3,
      fontSize: 8.5, fontWeight: 700, background: bg, color,
      border: `1px solid ${color}55`,
    }}>
      {code || '?'}
    </span>
  )
}

export function ProtoBadge({ proto }) {
  const isHTTP = proto === 'HTTP'
  return (
    <span style={{
      display: 'inline-block', padding: '1px 5px', borderRadius: 3,
      fontSize: 8.5, fontWeight: 700,
      background: isHTTP ? 'rgba(52,211,153,.15)' : 'rgba(96,165,250,.1)',
      color: isHTTP ? '#34d399' : '#79c0ff',
      border: `1px solid ${isHTTP ? 'rgba(52,211,153,.3)' : 'rgba(96,165,250,.2)'}`,
    }}>
      {proto}
    </span>
  )
}
