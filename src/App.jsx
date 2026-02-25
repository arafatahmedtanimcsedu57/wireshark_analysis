import { useState, useCallback, useMemo } from 'react'

import { parseHAR } from './parsers/parseHAR'
import { parseWiresharkJSON } from './parsers/parseWireshark'
import { correlate } from './parsers/correlate'

import { LandingScreen }  from './components/LandingScreen'
import { TopBar }         from './components/TopBar'
import { ChromePanel }    from './components/ChromePanel'
import { WiresharkPanel } from './components/WiresharkPanel'

export default function App() {
  const [harEntries, setHarEntries] = useState(null)
  const [wsPackets,  setWsPackets]  = useState(null)
  const [harName,    setHarName]    = useState('')
  const [jsonName,   setJsonName]   = useState('')
  const [loading,    setLoading]    = useState('')
  const [error,      setError]      = useState('')
  const [activeId,   setActiveId]   = useState(null)

  const correlated = useMemo(() =>
    harEntries ? correlate(harEntries, wsPackets || []) : null,
  [harEntries, wsPackets])

  const selectedEntry = useMemo(() =>
    correlated?.entries?.find(e => e.id === activeId) || null,
  [correlated, activeId])

  const hlSet = useMemo(() =>
    new Set((selectedEntry?.packets || []).map(p => p.no)),
  [selectedEntry])

  const stats = useMemo(() => {
    if (!correlated) return null
    return {
      resources:   correlated.entries.length,
      connections: correlated.connections.length,
      packets:     wsPackets?.length || 0,
      totalBytes:  correlated.entries.reduce((s, e) => s + (e.transferSize || e.size || 0), 0),
      synCount:    wsPackets?.filter(p => p.flags.includes('SYN') && !p.flags.includes('SYN-ACK')).length || 0,
      httpCount:   wsPackets?.filter(p => p.proto === 'HTTP').length || 0,
    }
  }, [correlated, wsPackets])

  // ── Load HAR ──────────────────────────────
  const loadHAR = useCallback(async file => {
    setLoading('Parsing HAR…')
    setError('')
    try {
      const text    = await file.text()
      const json    = JSON.parse(text)
      const entries = parseHAR(json)
      if (!entries.length) throw new Error('No entries found in HAR file')
      setHarEntries(entries)
      setHarName(file.name)
      setActiveId(null)
    } catch (e) {
      setError('HAR error: ' + e.message)
    }
    setLoading('')
  }, [])

  // ── Load Wireshark JSON ───────────────────
  const loadJSON = useCallback(async file => {
    setLoading('Parsing Wireshark JSON…')
    setError('')
    try {
      const text    = await file.text()
      const json    = JSON.parse(text)
      const packets = parseWiresharkJSON(json)
      if (!packets.length) throw new Error(
        'No packets found. Make sure this is a Wireshark JSON export (File → Export Packet Dissections → as JSON)'
      )
      setWsPackets(packets)
      setJsonName(file.name)
    } catch (e) {
      setError('JSON error: ' + e.message)
    }
    setLoading('')
  }, [])

  const handleReset = useCallback(() => {
    setHarEntries(null)
    setWsPackets(null)
    setHarName('')
    setJsonName('')
    setActiveId(null)
    setError('')
  }, [])

  const showLanding = !harEntries && !wsPackets

  if (showLanding) {
    return (
      <LandingScreen
        onLoadHAR={loadHAR}
        onLoadJSON={loadJSON}
        harName={harName}
        jsonName={jsonName}
        loading={loading}
        error={error}
      />
    )
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <TopBar
        stats={stats}
        harName={harName}
        jsonName={jsonName}
        onReset={handleReset}
        loading={loading}
      />

      {error && (
        <div style={{
          background: 'rgba(248,113,113,.08)',
          borderBottom: '1px solid rgba(248,113,113,.2)',
          padding: '5px 16px', fontSize: 10, color: '#f87171', flexShrink: 0,
        }}>
          ⚠ {error}
        </div>
      )}

      <div style={{
        flex: 1,
        display: 'grid',
        gridTemplateColumns: '300px 1fr',
        overflow: 'hidden',
      }}>
        <ChromePanel
          correlated={correlated}
          activeId={activeId}
          onSelect={id => setActiveId(id === activeId ? null : id)}
          onLoadHAR={loadHAR}
        />
        <WiresharkPanel
          packets={wsPackets}
          hlSet={hlSet}
          selectedEntry={selectedEntry}
          onLoadJSON={loadJSON}
        />
      </div>
    </div>
  )
}
