import { UploadZone } from './UploadZone'

export function LandingScreen({ onLoadHAR, onLoadJSON, harName, jsonName, loading, error }) {
  return (
    <div style={{
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 36,
      padding: 48,
      position: 'relative',
    }}>
      {/* Grid background */}
      <div style={{
        position: 'fixed', inset: 0,
        backgroundImage: 'linear-gradient(rgba(56,189,248,.03) 1px,transparent 1px),linear-gradient(90deg,rgba(56,189,248,.03) 1px,transparent 1px)',
        backgroundSize: '44px 44px',
        pointerEvents: 'none',
      }} />

      {/* Logo */}
      <div style={{ textAlign: 'center', position: 'relative' }}>
        <div style={{
          fontFamily: 'Syne, sans-serif',
          fontSize: 36,
          fontWeight: 800,
          color: '#38bdf8',
          letterSpacing: '-.02em',
          lineHeight: 1,
        }}>
          NetMapper
        </div>
        <div style={{ fontSize: 11, color: '#4b5568', marginTop: 6, letterSpacing: '.06em' }}>
          Chrome HAR × Wireshark JSON — packet-level correlation
        </div>
      </div>

      {/* Loading / Error */}
      {loading && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#38bdf8', fontSize: 11 }}>
          <div style={{
            width: 16, height: 16, border: '2px solid #38bdf8',
            borderTopColor: 'transparent', borderRadius: '50%',
            animation: 'spin .7s linear infinite',
          }} />
          {loading}
        </div>
      )}
      {error && (
        <div style={{
          color: '#f87171', fontSize: 11, maxWidth: 480,
          background: 'rgba(248,113,113,.08)',
          border: '1px solid rgba(248,113,113,.25)',
          borderRadius: 8, padding: '10px 16px',
        }}>
          ⚠ {error}
        </div>
      )}

      {/* Upload zones */}
      <div style={{ display: 'flex', gap: 20, width: '100%', maxWidth: 680 }}>
        <UploadZone
          label="Chrome HAR"
          icon="🌐"
          accept=".har"
          color="#4ade80"
          filename={harName}
          hint="Chrome DevTools → Network → right-click → Save all as HAR"
          onFile={onLoadHAR}
        />
        <UploadZone
          label="Wireshark JSON"
          icon="🦈"
          accept=".json"
          color="#38bdf8"
          filename={jsonName}
          hint="Wireshark → File → Export Packet Dissections → as JSON"
          onFile={onLoadJSON}
        />
      </div>

      {/* Instructions */}
      <div style={{
        fontSize: 9.5, color: '#2d3748',
        textAlign: 'center', lineHeight: 1.8,
        position: 'relative',
      }}>
        Upload both files or one at a time &nbsp;·&nbsp;
        HAR provides resource metadata &nbsp;·&nbsp;
        JSON provides TCP packet trace &nbsp;·&nbsp;
        App auto-correlates them<br />
        Click any Chrome resource to highlight its matching Wireshark packets
      </div>
    </div>
  )
}
