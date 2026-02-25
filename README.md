# NetMapper 🔬

**Chrome HAR × Wireshark PDF — packet-level network correlation**

Click a Chrome resource → see its exact TCP packets highlighted in Wireshark.

## Setup

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## How to export your files

**Chrome HAR:**
1. Open Chrome DevTools (F12)
2. Go to **Network** tab
3. Load your page
4. Right-click any request → **Save all as HAR with content**

**Wireshark PDF:**
1. Capture traffic in Wireshark
2. Apply display filter if needed (e.g. `http || tcp`)
3. **File → Export as PDF**

## Features

- 📂 Drag & drop HAR + PDF upload
- 🌐 Chrome DevTools panel — resources grouped by type (document, CSS, JS, image, font, JSON)
- 🦈 Wireshark panel — all packets with color-coded flags: `SYN` `SYN-ACK` `ACK` `PSH` `DATA` `DUP` `FIN`
- 🔗 Auto-correlation by HTTP path matching + connection ID
- ✨ Click any resource → matching packets highlight in gold, rest dims
- 🔍 Filter packets by type (SYN / HTTP / DATA / ACK / DUP) or free-text search
- 📋 Click any packet → detail card shows Seq, Ack, flags, endpoints

## Build for production

```bash
npm run build
# Output in dist/
```

## Tech stack

- React 18
- Vite 5
- pdfjs-dist (PDF text extraction)
- Zero other dependencies
# wireshark_analysis
