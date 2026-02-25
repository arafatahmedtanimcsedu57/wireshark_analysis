// Parses Wireshark JSON export (File → Export Packet Dissections → as JSON)

function getProto(protocols) {
  const parts = (protocols || '').split(':')
  for (const p of ['http', 'http2', 'dns', 'tls', 'ssl']) {
    if (parts.includes(p)) return p.toUpperCase()
  }
  if (parts.includes('tcp')) return 'TCP'
  if (parts.includes('udp')) return 'UDP'
  return (parts[parts.length - 1] || 'UNKNOWN').toUpperCase()
}

function extractHTTP(http) {
  let httpMethod = null, httpPath = null, httpStatus = null, info = ''
  for (const [key, val] of Object.entries(http)) {
    if (val && typeof val === 'object') {
      if (val['http.request.method']) {
        httpMethod = val['http.request.method']
        httpPath   = val['http.request.uri'] || null
        info       = key.replace(/\\r\\n$/, '').trim()
      }
      if (val['http.response.code']) {
        httpStatus = parseInt(val['http.response.code'])
        info       = key.replace(/\\r\\n$/, '').trim()
      }
    }
  }
  return { httpMethod, httpPath, httpStatus, info }
}

function extractFlags(tcpFlagsTree, proto, httpMethod, httpStatus) {
  const flags = []
  if (tcpFlagsTree) {
    const syn  = tcpFlagsTree['tcp.flags.syn']   === '1'
    const ack  = tcpFlagsTree['tcp.flags.ack']   === '1'
    const push = tcpFlagsTree['tcp.flags.push']  === '1'
    const fin  = tcpFlagsTree['tcp.flags.fin']   === '1'
    const rst  = tcpFlagsTree['tcp.flags.reset'] === '1'
    if (syn && ack) flags.push('SYN-ACK')
    else if (syn)   flags.push('SYN')
    if (!syn && ack) flags.push('ACK')
    if (push) flags.push('PSH')
    if (fin)  flags.push('FIN')
    if (rst)  flags.push('RST')
  }
  if (proto === 'HTTP') {
    if (httpMethod)      flags.push('GET')   // badge for any request method
    else if (httpStatus) flags.push('RESP')
    else                 flags.push('DATA')
  }
  return flags
}

function buildTCPInfo(tcp, flags) {
  const parts = []
  if (flags.length) parts.push('[' + flags.join(',') + ']')
  if (tcp['tcp.seq'] !== undefined) parts.push('Seq=' + tcp['tcp.seq'])
  if (tcp['tcp.ack'] !== undefined && tcp['tcp.ack'] !== '0') parts.push('Ack=' + tcp['tcp.ack'])
  if (tcp['tcp.len'] !== undefined) parts.push('Len=' + tcp['tcp.len'])
  return parts.join(' ')
}

export function parseWiresharkJSON(json) {
  const packets = []
  for (const entry of json) {
    const layers = entry?._source?.layers
    if (!layers) continue

    const frame = layers.frame || {}
    const ip    = layers.ip    || {}
    const tcp   = layers.tcp   || null
    const udp   = layers.udp   || null
    const http  = layers.http  || null

    const proto = getProto(frame['frame.protocols'])

    let httpMethod = null, httpPath = null, httpStatus = null, info = ''
    if (http) {
      const h = extractHTTP(http)
      httpMethod = h.httpMethod
      httpPath   = h.httpPath
      httpStatus = h.httpStatus
      info       = h.info
    }

    const flags = extractFlags(tcp?.['tcp.flags_tree'], proto, httpMethod, httpStatus)

    if (!http && tcp) {
      info = buildTCPInfo(tcp, flags)
    }

    packets.push({
      no:        parseInt(frame['frame.number'])       || 0,
      time:      parseFloat(frame['frame.time_relative']) || 0,
      src:       ip['ip.src'] || '',
      dst:       ip['ip.dst'] || '',
      proto,
      len:       parseInt(frame['frame.len']) || 0,
      info,
      flags,
      srcPort:   tcp ? (parseInt(tcp['tcp.srcport']) || null) : (udp ? (parseInt(udp['udp.srcport']) || null) : null),
      dstPort:   tcp ? (parseInt(tcp['tcp.dstport']) || null) : (udp ? (parseInt(udp['udp.dstport']) || null) : null),
      seq:       tcp ? parseInt(tcp['tcp.seq']) : undefined,
      ack:       tcp ? parseInt(tcp['tcp.ack']) : undefined,
      tcpLen:    tcp ? parseInt(tcp['tcp.len']) : undefined,
      httpMethod,
      httpPath,
      httpStatus,
    })
  }
  return packets
}
