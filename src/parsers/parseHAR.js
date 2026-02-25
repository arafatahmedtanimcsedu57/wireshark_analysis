export function parseHAR(json) {
  const entries = json?.log?.entries || []
  return entries.map((e, i) => {
    let urlObj
    try { urlObj = new URL(e.request?.url || 'http://unknown') }
    catch { urlObj = { hostname: 'unknown', pathname: '/', port: '', protocol: 'http:' } }

    const mime = e.response?.content?.mimeType || ''
    const rawName = urlObj.pathname.split('/').pop() || urlObj.hostname

    const type =
      mime.includes('html') ? 'document'
      : mime.includes('css') ? 'stylesheet'
      : mime.includes('javascript') || mime.includes('js') ? 'script'
      : mime.includes('image') || /\.(gif|png|jpg|jpeg|svg|webp|ico)$/i.test(urlObj.pathname) ? 'image'
      : mime.includes('font') || /\.(woff|woff2|ttf|otf)$/i.test(urlObj.pathname) ? 'font'
      : mime.includes('json') ? 'json'
      : urlObj.pathname.endsWith('.css') ? 'stylesheet'
      : urlObj.pathname.endsWith('.js') ? 'script'
      : 'other'

    return {
      id: i,
      name: rawName || urlObj.hostname,
      fullUrl: e.request?.url || '',
      path: urlObj.pathname,
      hostname: urlObj.hostname,
      port: urlObj.port || (urlObj.protocol === 'https:' ? '443' : '80'),
      status: e.response?.status || 0,
      method: e.request?.method || 'GET',
      mime,
      type,
      size: e.response?.bodySize || 0,
      transferSize: e.response?._transferSize || e.response?.bodySize || 0,
      time: Math.round(e.time || 0),
      startedAt: e.startedDateTime || '',
      timings: e.timings || {},
      protocol: e.response?.httpVersion || 'http/1.1',
      initiator: e._initiator?.type || 'other',
      serverIP: e.serverIPAddress || urlObj.hostname,
      connectionId: e.connection || String(i),
    }
  })
}
