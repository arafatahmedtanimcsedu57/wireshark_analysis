import { fmt } from '../utils'

export function TopBar({ stats, harName, jsonName, onReset, loading }) {
  return (
    <div style={{
      background: '#0d1117',
      borderBottom: '1px solid #1c2333',
      padding: '6px 16px',
      display: 'flex',
      alignItems: 'center',
      gap: 14,
      flexShrink: 0,
      flexWrap: 'wrap',
    }}>
      <span style={{
        fontFamily: 'Syne, sans-serif',
        fontWeight: 800,
        color: '#38bdf8',
        fontSize: 15,
        letterSpacing: '-.01em',
        flexShrink: 0,
      }}>
        NetMapper
      </span>

      <div style={{ width: 1, height: 18, background: '#1c2333', flexShrink: 0 }} />

      {stats && [
        { l: 'Resources',   v: stats.resources,          c: '#4ade80' },
        { l: 'Connections', v: stats.connections,         c: '#38bdf8' },
        { l: 'Packets',     v: stats.packets,             c: '#c084fc' },
        { l: 'SYN',         v: stats.synCount,            c: '#f87171' },
        { l: 'HTTP',        v: stats.httpCount,           c: '#34d399' },
        { l: 'Total',       v: fmt.size(stats.totalBytes), c: '#fbbf24' },
      ].map(({ l, v, c }) => (
        <div key={l} style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          <span style={{ fontSize: 7.5, color: '#4b5568', textTransform: 'uppercase', letterSpacing: '.1em' }}>{l}</span>
          <span style={{ fontSize: 12, fontWeight: 700, color: c }}>{v}</span>
        </div>
      ))}

      {loading && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#38bdf8', fontSize: 10 }}>
          <div style={{
            width: 12, height: 12, border: '2px solid #38bdf8',
            borderTopColor: 'transparent', borderRadius: '50%',
            animation: 'spin .7s linear infinite',
          }} />
          {loading}
        </div>
      )}

      <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, alignItems: 'center' }}>
        {harName && (
          <span style={{
            fontSize: 9, color: '#4b5568',
            background: '#111620', border: '1px solid #1c2333',
            borderRadius: 4, padding: '2px 8px',
          }}>
            🌐 {harName}
          </span>
        )}
        {jsonName && (
          <span style={{
            fontSize: 9, color: '#4b5568',
            background: '#111620', border: '1px solid #1c2333',
            borderRadius: 4, padding: '2px 8px',
          }}>
            🦈 {jsonName}
          </span>
        )}
        <button
          onClick={onReset}
          style={{
            fontSize: 9, color: '#6b7280',
            background: '#111620', border: '1px solid #1c2333',
            borderRadius: 4, padding: '2px 10px', cursor: 'pointer',
          }}
        >
          ✕ reset
        </button>
      </div>
    </div>
  )
}
