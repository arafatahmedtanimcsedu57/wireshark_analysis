const SERVER_PORTS = new Set([80, 443, 8080, 8443, 8000, 3000, 9, 10, 40])

function getClientPort(pkt) {
  if (SERVER_PORTS.has(pkt.dstPort)) return pkt.srcPort
  if (SERVER_PORTS.has(pkt.srcPort)) return pkt.dstPort
  return Math.max(pkt.srcPort || 0, pkt.dstPort || 0)
}

export function correlate(harEntries, packets) {
  // ── 1. Group packets by client TCP port (= one connection) ──
  const connMap = {} // portStr → packet[]
  for (const pkt of packets) {
    if (!pkt.srcPort && !pkt.dstPort) continue
    const cliPort = getClientPort(pkt)
    if (!cliPort) continue
    const key = String(cliPort)
    if (!connMap[key]) connMap[key] = []
    connMap[key].push(pkt)
  }

  // ── 2. Build HTTP path/filename → connKey lookup ──
  const pathToConn = {}   // full path → connKey
  const fileToConn = {}   // filename  → connKey

  for (const [key, pkts] of Object.entries(connMap)) {
    for (const pkt of pkts) {
      if (!pkt.httpPath) continue
      const clean = pkt.httpPath.replace(/\s+/g, '').replace(/\?.*/, '')
      pathToConn[clean] = key
      if (clean === '/') pathToConn['__root__'] = key
      const fn = clean.split('/').pop()
      if (fn) fileToConn[fn] = key
    }
  }

  // ── 3. Match each HAR entry to a connection ──
  const entries = harEntries.map(entry => {
    const entryPath = entry.path.replace(/\?.*/, '').replace(/\s+/g, '')
    const entryFile = entryPath.split('/').pop()
    const isRoot    = entryPath === '/' || entryPath === ''

    let connKey =
      (isRoot ? pathToConn['__root__'] : null) ||
      pathToConn[entryPath] ||
      fileToConn[entryFile] ||
      (entry.connectionId && connMap[entry.connectionId] ? entry.connectionId : null) ||
      null

    // Fallback: first connection that has any HTTP packets
    if (!connKey) {
      for (const [key, pkts] of Object.entries(connMap)) {
        if (pkts.some(p => p.proto === 'HTTP')) { connKey = key; break }
      }
    }

    const pkts = connKey ? (connMap[connKey] || []) : []
    return { ...entry, connKey, packets: pkts }
  })

  // ── 4. Connection summary list ──
  const connections = Object.entries(connMap).map(([port, pkts]) => {
    const synPkt    = pkts.find(p =>  p.flags.includes('SYN') && !p.flags.includes('SYN-ACK'))
    const synAckPkt = pkts.find(p =>  p.flags.includes('SYN-ACK'))
    const httpPkts  = pkts.filter(p => p.proto === 'HTTP')
    const servers   = [...new Set(pkts.flatMap(p => [p.src, p.dst]).filter(Boolean))]
      .filter(ip => SERVER_PORTS.has(/* we don't have port here */ 80) || ip !== pkts[0]?.src)

    return {
      port,
      pkts,
      synPkt,
      synAckPkt,
      httpPkts,
      server: pkts.find(p => SERVER_PORTS.has(p.srcPort))?.src
           || pkts.find(p => SERVER_PORTS.has(p.dstPort))?.dst
           || '?',
      totalBytes: pkts.reduce((s, p) => s + p.len, 0),
    }
  })

  return { entries, connections, connMap }
}
