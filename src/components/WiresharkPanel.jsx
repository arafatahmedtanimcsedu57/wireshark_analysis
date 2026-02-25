import { useState, useRef, useEffect, useMemo } from 'react'
import { FlagBadge, ProtoBadge } from './Badges'
import { UploadZone } from './UploadZone'
import { fmt } from '../utils'

function PacketDetailCard({ pkt }) {
  if (!pkt) return null
  return (
    <div style={{
      borderTop: '1px solid #1c2333', padding: 10,
      background: '#080a0f', flexShrink: 0,
      animation: 'fadeIn .15s ease',
    }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
        {[
          {
            title: `Frame #${pkt.no}`,
            rows: [
              ['Time', fmt.ts(pkt.time)],
              ['Proto', pkt.proto],
              ['Length', `${pkt.len} bytes`],
            ]
          },
          {
            title: 'Endpoints',
            rows: [
              ['Src', `${pkt.src}${pkt.srcPort ? ':' + pkt.srcPort : ''}`],
              ['Dst', `${pkt.dst}${pkt.dstPort ? ':' + pkt.dstPort : ''}`],
            ]
          },
          {
            title: 'TCP State',
            custom: (
              <div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3, marginBottom: 5 }}>
                  {(pkt.flags || []).map(f => <FlagBadge key={f} flag={f} />)}
                </div>
                {pkt.seq  != null && <div style={{ fontSize: 9, color: '#dde3ee', marginBottom: 2 }}><span style={{ color: '#4b5568' }}>Seq: </span>{pkt.seq}</div>}
                {pkt.ack  != null && <div style={{ fontSize: 9, color: '#dde3ee', marginBottom: 2 }}><span style={{ color: '#4b5568' }}>Ack: </span>{pkt.ack}</div>}
                {pkt.tcpLen != null && <div style={{ fontSize: 9, color: '#dde3ee' }}><span style={{ color: '#4b5568' }}>Data: </span>{pkt.tcpLen}B</div>}
              </div>
            )
          },
          {
            title: 'Info',
            custom: (
              <div>
                {pkt.httpPath && (
                  <div style={{ fontSize: 9.5, color: '#4ade80', marginBottom: 4, fontWeight: 600 }}>
                    {pkt.httpMethod} {pkt.httpPath}
                  </div>
                )}
                {pkt.httpStatus && (
                  <div style={{ fontSize: 9.5, color: '#34d399', marginBottom: 4 }}>
                    HTTP {pkt.httpStatus}
                  </div>
                )}
                <div style={{ fontSize: 8.5, color: '#4b5568', lineHeight: 1.5, wordBreak: 'break-all' }}>
                  {pkt.info}
                </div>
              </div>
            )
          },
        ].map((card, i) => (
          <div key={i} style={{
            background: 'rgba(255,255,255,.025)',
            border: '1px solid #1c2333',
            borderRadius: 5, padding: '6px 9px',
          }}>
            <div style={{ fontSize: 7.5, color: '#4b5568', textTransform: 'uppercase', letterSpacing: '.1em', marginBottom: 5 }}>
              {card.title}
            </div>
            {card.custom || (card.rows || []).map(([k, v]) => (
              <div key={k} style={{ fontSize: 9, color: '#dde3ee', marginBottom: 2, wordBreak: 'break-all' }}>
                <span style={{ color: '#4b5568' }}>{k}: </span>{v}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

export function WiresharkPanel({ packets, hlSet, selectedEntry, onLoadJSON }) {
  const [search, setSearch]     = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [activePkt, setActivePkt]   = useState(null)
  const listRef = useRef()

  // Reset active packet when selection changes
  useEffect(() => { setActivePkt(null) }, [selectedEntry])

  // Scroll to first highlighted on selection
  useEffect(() => {
    if (!selectedEntry || !listRef.current) return
    const t = setTimeout(() => {
      const el = listRef.current?.querySelector('[data-hl="true"]')
      if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' })
    }, 80)
    return () => clearTimeout(t)
  }, [selectedEntry])

  const displayed = useMemo(() => {
    let list = packets || []
    if (search) {
      const q = search.toLowerCase()
      list = list.filter(p =>
        p.info?.toLowerCase().includes(q) ||
        p.src?.includes(q) || p.dst?.includes(q) ||
        String(p.no).includes(q) ||
        p.proto?.toLowerCase().includes(q)
      )
    }
    if (typeFilter !== 'all') {
      list = list.filter(p => {
        if (typeFilter === 'syn')  return p.flags.includes('SYN')
        if (typeFilter === 'http') return p.proto === 'HTTP'
        if (typeFilter === 'data') return p.flags.includes('DATA') || p.flags.includes('PSH')
        if (typeFilter === 'ack')  return p.flags.includes('ACK') && !p.flags.includes('SYN')
        if (typeFilter === 'dup')  return p.flags.includes('DUP') || p.flags.includes('OOO')
        return true
      })
    }
    return list
  }, [packets, search, typeFilter])

  const hasPackets = packets && packets.length > 0

  return (
    <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

      {/* Toolbar */}
      <div style={{
        padding: '5px 10px', background: '#0d1117',
        borderBottom: '1px solid #1c2333',
        display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0, flexWrap: 'wrap',
      }}>
        <span style={{ fontSize: 9, color: '#4b5568', textTransform: 'uppercase', letterSpacing: '.08em', flexShrink: 0 }}>
          🦈 Wireshark
        </span>

        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Filter packets…"
          style={{
            flex: 1, maxWidth: 220,
            background: '#111620', border: '1px solid #1c2333',
            borderRadius: 4, padding: '3px 8px',
            fontSize: 10, color: '#dde3ee', outline: 'none',
          }}
        />

        {['all', 'syn', 'http', 'data', 'ack', 'dup'].map(f => (
          <button
            key={f}
            onClick={() => setTypeFilter(f)}
            style={{
              fontSize: 8.5, padding: '2px 8px', borderRadius: 3,
              cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '.08em',
              background: typeFilter === f ? 'rgba(56,189,248,.15)' : 'transparent',
              color:      typeFilter === f ? '#38bdf8' : '#4b5568',
              border:     typeFilter === f ? '1px solid rgba(56,189,248,.3)' : '1px solid transparent',
              transition: 'all .15s',
            }}
          >
            {f}
          </button>
        ))}

        {!hasPackets && (
          <label style={{
            cursor: 'pointer', fontSize: 9, color: '#38bdf8',
            border: '1px solid rgba(56,189,248,.3)', borderRadius: 4,
            padding: '2px 10px', background: 'rgba(56,189,248,.07)', marginLeft: 'auto',
          }}>
            + Load JSON
            <input type="file" accept=".json" style={{ display: 'none' }} onChange={e => onLoadJSON(e.target.files[0])} />
          </label>
        )}

        {selectedEntry && (
          <span style={{ fontSize: 9, color: '#fbbf24', marginLeft: 'auto', flexShrink: 0 }}>
            {hlSet.size} pkts for "{selectedEntry.name}"
          </span>
        )}
      </div>

      {/* Column headers */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '52px 88px 120px 120px 58px 54px 1fr',
        gap: 3, padding: '4px 10px',
        background: '#0f1318', borderBottom: '1px solid #1c2333',
        fontSize: 8, color: '#374151', textTransform: 'uppercase', letterSpacing: '.08em', flexShrink: 0,
      }}>
        <div>No.</div><div>Time</div><div>Source</div><div>Destination</div>
        <div>Proto</div><div>Len</div><div>Info</div>
      </div>

      {/* Packet list */}
      {!hasPackets ? (
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40 }}>
          <div style={{ width: 300 }}>
            <div style={{ fontSize: 10, color: '#4b5568', textAlign: 'center', marginBottom: 16 }}>
              No Wireshark JSON loaded
            </div>
            <UploadZone
              label="Drop Wireshark JSON" icon="🦈" accept=".json"
              color="#38bdf8" filename=""
              hint="Wireshark → File → Export Packet Dissections → as JSON"
              onFile={onLoadJSON}
            />
          </div>
        </div>
      ) : (
        <div ref={listRef} style={{ overflowY: 'auto', flex: 1 }}>
          {displayed.map(p => {
            const isHl  = hlSet.has(p.no)
            const isDim = selectedEntry && !isHl
            const isSel = activePkt?.no === p.no
            const clientToServer = p.dstPort === 80 || p.dstPort === 443 || p.dstPort === 8080

            return (
              <div
                key={p.no}
                data-hl={isHl ? 'true' : undefined}
                onClick={() => setActivePkt(isSel ? null : p)}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '52px 88px 120px 120px 58px 54px 1fr',
                  gap: 3, padding: '3px 10px',
                  borderBottom: '1px solid rgba(28,35,51,.55)',
                  cursor: 'pointer',
                  borderLeft: `3px solid ${isSel ? '#38bdf8' : isHl ? '#fbbf24' : 'transparent'}`,
                  background: isSel ? 'rgba(56,189,248,.08)' : isHl ? 'rgba(251,191,36,.07)' : 'transparent',
                  opacity: isDim ? 0.2 : 1,
                  transition: 'background .08s, opacity .08s',
                  alignItems: 'center',
                }}
                onMouseEnter={e2 => { if (!isHl && !isSel) e2.currentTarget.style.background = 'rgba(255,255,255,.02)' }}
                onMouseLeave={e2 => { if (!isHl && !isSel) e2.currentTarget.style.background = 'transparent' }}
              >
                <div style={{ color: '#374151', fontSize: 9.5 }}>{p.no}</div>
                <div style={{ color: '#374151', fontSize: 9.5 }}>
                  {typeof p.time === 'number' ? p.time.toFixed(6) : p.time}
                </div>
                <div style={{ color: clientToServer ? '#60a5fa' : '#4ade80', fontSize: 9.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {p.src}
                </div>
                <div style={{ color: clientToServer ? '#4ade80' : '#60a5fa', fontSize: 9.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {p.dst}
                </div>
                <div style={{ textAlign: 'center' }}>
                  <ProtoBadge proto={p.proto} />
                </div>
                <div style={{ color: '#374151', fontSize: 9.5, textAlign: 'right' }}>{p.len}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 2, overflow: 'hidden' }}>
                  {(p.flags || []).map(f => <FlagBadge key={f} flag={f} />)}
                  <span style={{ fontSize: 8.5, color: '#4b5568', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {p.httpMethod ? `${p.httpMethod} ${p.httpPath}` : p.info?.substring(0, 90)}
                  </span>
                </div>
              </div>
            )
          })}
          {displayed.length === 0 && (
            <div style={{ padding: 30, textAlign: 'center', color: '#4b5568', fontSize: 10 }}>
              No packets match the current filter
            </div>
          )}
        </div>
      )}

      <PacketDetailCard pkt={activePkt} />
    </div>
  )
}
