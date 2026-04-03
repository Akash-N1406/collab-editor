import { setupWSConnection } from 'y-websocket/bin/utils';
import * as Y from 'yjs';

// docStore holds live Y.Doc instances keyed by sessionId
// These are the authoritative in-memory documents
const docStore = new Map();

export function getOrCreateDoc(sessionId) {
    if (!docStore.has(sessionId)) {
        docStore.set(sessionId, new Y.Doc());
    }
    return docStore.get(sessionId);
}

export function setupWSServer(wss) {
    wss.on('connection', (ws, req) => {
        // URL format: ws://localhost:4000/<sessionId>
        const sessionId = req.url?.slice(1) ?? 'default';

        console.log(`Client connected to session: ${sessionId}`);

        // y-websocket's setupWSConnection does ALL the heavy lifting:
        // - Handles Yjs sync protocol (step1/step2 handshake)
        // - Broadcasts updates to all peers in the room
        // - Manages awareness (cursor/presence) state
        // - Handles binary Yjs update messages efficiently
        setupWSConnection(ws, req, {
            docName: sessionId,
            gc: true, // garbage-collect deleted content
        });

        ws.on('close', () => {
            console.log(`Client left session: ${sessionId}`);
        });
    });
}