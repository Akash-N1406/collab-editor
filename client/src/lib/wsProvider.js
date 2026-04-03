import * as Y from 'yjs';
import { WebsocketProvider } from 'y-websocket';
import { IndexeddbPersistence } from 'y-indexeddb';

const SERVER_URL = 'ws://localhost:4000';

export function createCollabSession(sessionId, userInfo) {
    const ydoc = new Y.Doc();

    // ── IndexedDB persistence (offline-first) ──────────────────────────────
    // This syncs the Yjs doc to IndexedDB under the key `collab-editor-<sessionId>`.
    // On page load, it immediately restores the last known state from disk
    // BEFORE the WebSocket even connects — so the editor is never blank.
    const idbPersistence = new IndexeddbPersistence(
        `collab-editor-${sessionId}`,
        ydoc
    );

    // idbPersistence emits 'synced' when the local DB has been loaded into ydoc.
    // We expose this promise so the caller can wait before mounting the editor.
    const localSynced = new Promise((resolve) => {
        idbPersistence.on('synced', resolve);
    });

    // ── WebSocket provider (real-time sync) ────────────────────────────────
    // This connects to the server and syncs with remote peers.
    // If offline, it queues updates and replays them when reconnected.
    const provider = new WebsocketProvider(
        SERVER_URL,
        sessionId,
        ydoc,
        { connect: true }
    );

    provider.awareness.setLocalState({
        user: userInfo,
        cursor: null,
    });

    // Attach idbPersistence to provider so we can destroy it on cleanup
    provider._idbPersistence = idbPersistence;
    provider._localSynced = localSynced;

    return { ydoc, provider, localSynced };
}