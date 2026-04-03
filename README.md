# Collab Editor

A real-time collaborative code editor built with:

- **Frontend**: React + Vite + Monaco Editor
- **Sync**: Yjs CRDT (conflict-free real-time collaboration)
- **Transport**: WebSocket (y-websocket)
- **Offline**: y-indexeddb (edits persist and sync on reconnect)
- **Backend**: Node.js + Express

## Running locally

**Server**
\`\`\`bash
cd server
npm install
npm run dev
\`\`\`

**Client**
\`\`\`bash
cd client
npm install
npm run dev
\`\`\`

Open http://localhost:5173, create a session, copy the invite link, open it in another tab.

## Features
- Real-time collaborative editing with cursor awareness
- Conflict-free sync using CRDTs
- Offline editing — changes sync automatically on reconnect
- Shareable session links
- Multi-language syntax highlighting
