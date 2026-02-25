import { useState, useRef } from 'react'

export function UploadZone({ label, icon, accept, onFile, filename, color, hint }) {
  const ref  = useRef()
  const [drag, setDrag] = useState(false)
  const handle = f => f && onFile(f)

  return (
    <div
      onClick={() => ref.current.click()}
      onDragOver={e  => { e.preventDefault(); setDrag(true) }}
      onDragLeave={() => setDrag(false)}
      onDrop={e => { e.preventDefault(); setDrag(false); handle(e.dataTransfer.files[0]) }}
      style={{
        flex: 1,
        border: `2px dashed ${drag || filename ? color : '#1c2333'}`,
        borderRadius: 12,
        padding: '28px 20px',
        cursor: 'pointer',
        textAlign: 'center',
        background: drag ? `${color}12` : filename ? `${color}08` : '#0d1117',
        transition: 'all 0.2s',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        minHeight: 160,
        userSelect: 'none',
      }}
    >
      <input
        ref={ref}
        type="file"
        accept={accept}
        style={{ display: 'none' }}
        onChange={e => handle(e.target.files[0])}
      />
      <div style={{ fontSize: 34 }}>{icon}</div>
      <div style={{
        fontSize: 14,
        fontWeight: 700,
        fontFamily: 'Syne, sans-serif',
        color: filename ? color : '#dde3ee',
      }}>
        {filename || label}
      </div>
      {!filename && (
        <div style={{ fontSize: 9.5, color: '#4b5568', lineHeight: 1.6 }}>
          {hint}<br />
          <span style={{ color, opacity: 0.8 }}>{accept}</span>
        </div>
      )}
      {filename && (
        <div style={{ fontSize: 9, color: '#4b5568' }}>✓ loaded — click to replace</div>
      )}
    </div>
  )
}
