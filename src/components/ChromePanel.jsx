import { UploadZone } from './UploadZone'
import { StatusBadge, FlagBadge } from './Badges'
import { TYPE_COLOR, fmt } from '../utils'

function TypeSection({ type, entries, activeId, onSelect }) {
  return (
    <div>
      <div style={{
        padding: '4px 10px',
        background: 'rgba(17,22,32,.95)',
        borderBottom: '1px solid #1c2333',
        fontSize: 8.5,
        color: '#4b5568',
        textTransform: 'uppercase',
        letterSpacing: '.12em',
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        position: 'sticky',
        top: 0,
        zIndex: 2,
      }}>
        <div style={{
          width: 6, height: 6, borderRadius: '50%',
          background: TYPE_COLOR[type] || '#94a3b8',
          flexShrink: 0,
        }} />
        {type}
        <span style={{ marginLeft: 'auto', color: '#2d3748' }}>{entries.length}</span>
      </div>

      {entries.map(e => {
        const active = activeId === e.id
        const color  = TYPE_COLOR[e.type] || '#94a3b8'
        return (
          <div
            key={e.id}
            onClick={() => onSelect(active ? null : e.id)}
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 36px 55px 52px',
              gap: 4,
              padding: '5px 10px',
              borderBottom: '1px solid rgba(28,35,51,.5)',
              cursor: 'pointer',
              borderLeft: `3px solid ${active ? color : 'transparent'}`,
              background: active ? `${color}0d` : 'transparent',
              transition: 'background .1s',
              alignItems: 'center',
            }}
            onMouseEnter={e2 => { if (!active) e2.currentTarget.style.background = 'rgba(255,255,255,.025)' }}
            onMouseLeave={e2 => { if (!active) e2.currentTarget.style.background = 'transparent' }}
          >
            <div style={{
              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
              fontSize: 10, color: active ? color : '#dde3ee',
            }} title={e.fullUrl}>
              {e.name || e.hostname}
            </div>
            <div><StatusBadge code={e.status} /></div>
            <div style={{ fontSize: 9, color: '#fb923c', textAlign: 'right' }}>
              {fmt.size(e.transferSize || e.size)}
            </div>
            <div style={{
              fontSize: 9, textAlign: 'right',
              color: e.time > 500 ? '#f87171' : e.time > 100 ? '#fbbf24' : '#4b5568',
            }}>
              {fmt.time(e.time)}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function DetailPane({ entry }) {
  if (!entry) return null
  return (
    <div style={{
      borderTop: '1px solid #1c2333',
      padding: 10,
      background: '#080a0f',
      flexShrink: 0,
      maxHeight: 210,
      overflowY: 'auto',
    }}>
      <div style={{ fontSize: 9, color: '#fbbf24', fontWeight: 700, marginBottom: 7 }}>
        📦 {entry.name}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5 }}>
        {[
          ['URL', (entry.fullUrl || '').substring(0, 55) + ((entry.fullUrl || '').length > 55 ? '…' : '')],
          ['Server IP', entry.serverIP || '—'],
          ['Connection', entry.connectionId || '—'],
          ['Status', entry.status || '—'],
          ['Size', fmt.size(entry.transferSize || entry.size)],
          ['Time', fmt.time(entry.time)],
          ['Matched pkts', entry.packets?.length || 0],
        ].map(([k, v]) => (
          <div key={k} style={{
            background: 'rgba(255,255,255,.03)',
            border: '1px solid #1c2333',
            borderRadius: 5,
            padding: '5px 8px',
          }}>
            <div style={{ fontSize: 7.5, color: '#4b5568', textTransform: 'uppercase', letterSpacing: '.1em', marginBottom: 3 }}>{k}</div>
            <div style={{ fontSize: 9, color: '#dde3ee', wordBreak: 'break-all' }}>{v}</div>
          </div>
        ))}
      </div>

      {entry.packets?.length > 0 && (
        <div style={{ marginTop: 8 }}>
          <div style={{ fontSize: 8, color: '#4b5568', textTransform: 'uppercase', letterSpacing: '.1em', marginBottom: 5 }}>
            TCP Flow Preview
          </div>
          {entry.packets.slice(0, 7).map((p, i) => {
            const fromServer = p.src && (p.src === entry.serverIP || p.dstPort > p.srcPort)
            return (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: 4,
                padding: '2px 6px', borderRadius: 4, marginBottom: 2,
                background: fromServer ? 'rgba(74,222,128,.05)' : 'rgba(56,189,248,.05)',
                border: `1px solid ${fromServer ? 'rgba(74,222,128,.12)' : 'rgba(56,189,248,.12)'}`,
              }}>
                <span style={{ fontSize: 8, color: '#374151', width: 22, flexShrink: 0 }}>#{p.no}</span>
                <span style={{ fontSize: 9, color: fromServer ? '#4ade80' : '#38bdf8', flexShrink: 0 }}>
                  {fromServer ? '←' : '→'}
                </span>
                {p.flags?.map(f => <FlagBadge key={f} flag={f} />)}
                <span style={{ fontSize: 8, color: '#374151', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                  {p.httpPath ? `${p.httpMethod} ${p.httpPath}` : p.info?.substring(0, 45)}
                </span>
              </div>
            )
          })}
          {entry.packets.length > 7 && (
            <div style={{ fontSize: 8, color: '#4b5568', paddingLeft: 4, marginTop: 3 }}>
              +{entry.packets.length - 7} more — highlighted in packet panel →
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export function ChromePanel({ correlated, activeId, onSelect, onLoadHAR }) {
  const entries = correlated?.entries || []

  const grouped = entries.reduce((acc, e) => {
    if (!acc[e.type]) acc[e.type] = []
    acc[e.type].push(e)
    return acc
  }, {})

  const selected = entries.find(e => e.id === activeId)

  return (
    <div style={{
      display: 'flex', flexDirection: 'column',
      borderRight: '1px solid #1c2333', overflow: 'hidden', background: '#0d1117',
    }}>
      {/* Chrome tab bar */}
      <div style={{
        padding: '5px 10px', background: '#111620',
        borderBottom: '1px solid #1c2333',
        display: 'flex', alignItems: 'center', gap: 6,
      }}>
        {['#ff5f57', '#febc2e', '#28c840'].map(c => (
          <div key={c} style={{ width: 8, height: 8, borderRadius: '50%', background: c }} />
        ))}
        <span style={{ fontSize: 9, color: '#4b5568', marginLeft: 4, letterSpacing: '.08em', textTransform: 'uppercase' }}>
          Chrome DevTools — Network
        </span>
      </div>

      {/* Column headers */}
      <div style={{
        display: 'grid', gridTemplateColumns: '1fr 36px 55px 52px',
        gap: 4, padding: '4px 10px',
        background: '#111620', borderBottom: '1px solid #1c2333',
        fontSize: 8, color: '#4b5568', textTransform: 'uppercase', letterSpacing: '.08em',
      }}>
        <div>Name</div><div>St.</div><div>Size</div><div>Time</div>
      </div>

      {/* Resource list */}
      <div style={{ overflowY: 'auto', flex: 1 }}>
        {!entries.length ? (
          <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ fontSize: 10, color: '#4b5568', textAlign: 'center' }}>No HAR loaded</div>
            <UploadZone
              label="Drop HAR file" icon="🌐" accept=".har"
              color="#4ade80" filename=""
              hint="Chrome DevTools → Network → Save all as HAR"
              onFile={onLoadHAR}
            />
          </div>
        ) : (
          Object.entries(grouped).map(([type, typeEntries]) => (
            <TypeSection
              key={type}
              type={type}
              entries={typeEntries}
              activeId={activeId}
              onSelect={onSelect}
            />
          ))
        )}
      </div>

      <DetailPane entry={selected} />
    </div>
  )
}
