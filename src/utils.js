export const TYPE_COLOR = {
  document:  '#4ade80',
  stylesheet: '#f472b6',
  script:    '#fb923c',
  image:     '#60a5fa',
  font:      '#a78bfa',
  json:      '#34d399',
  other:     '#94a3b8',
}

export const FLAG_STYLE = {
  'SYN':     { bg: 'rgba(248,113,113,.18)',  color: '#f87171', border: 'rgba(248,113,113,.35)' },
  'SYN-ACK': { bg: 'rgba(251,146,60,.18)',   color: '#fb923c', border: 'rgba(251,146,60,.35)'  },
  'ACK':     { bg: 'rgba(96,165,250,.13)',   color: '#60a5fa', border: 'rgba(96,165,250,.28)'  },
  'PSH':     { bg: 'rgba(192,132,252,.13)',  color: '#c084fc', border: 'rgba(192,132,252,.28)' },
  'FIN':     { bg: 'rgba(244,63,94,.18)',    color: '#f43f5e', border: 'rgba(244,63,94,.35)'   },
  'RST':     { bg: 'rgba(239,68,68,.25)',    color: '#ef4444', border: 'rgba(239,68,68,.4)'    },
  'DUP':     { bg: 'rgba(107,114,128,.18)',  color: '#6b7280', border: 'rgba(107,114,128,.3)'  },
  'OOO':     { bg: 'rgba(107,114,128,.18)',  color: '#6b7280', border: 'rgba(107,114,128,.3)'  },
  'GET':     { bg: 'rgba(74,222,128,.18)',   color: '#4ade80', border: 'rgba(74,222,128,.35)'  },
  'RESP':    { bg: 'rgba(52,211,153,.15)',   color: '#34d399', border: 'rgba(52,211,153,.3)'   },
  'DATA':    { bg: 'rgba(147,197,253,.12)',  color: '#93c5fd', border: 'rgba(147,197,253,.25)' },
}

export const fmt = {
  size(b) {
    if (!b || b <= 0) return '—'
    if (b < 1024)    return b + ' B'
    if (b < 1048576) return (b / 1024).toFixed(1) + ' kB'
    return (b / 1048576).toFixed(2) + ' MB'
  },
  time(ms) {
    if (!ms || ms <= 0) return '—'
    if (ms < 1000) return ms + ' ms'
    return (ms / 1000).toFixed(2) + ' s'
  },
  ts(t) {
    return typeof t === 'number' ? t.toFixed(6) + 's' : String(t)
  },
}
