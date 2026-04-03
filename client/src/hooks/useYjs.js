import { useEffect, useState } from 'react';
import { createCollabSession } from '../lib/wsProvider';

export function useYjs(sessionId, userInfo) {
    const [ydoc, setYdoc] = useState(null);
    const [provider, setProvider] = useState(null);
    const [synced, setSynced] = useState(false);
    const [connected, setConnected] = useState(false);
    const [localReady, setLocalReady] = useState(false);
    // localReady = IndexedDB has loaded → safe to mount editor

    useEffect(() => {
        if (!sessionId) return;

        const { ydoc: doc, provider: prov, localSynced } = createCollabSession(
            sessionId,
            userInfo
        );

        // Wait for IndexedDB to restore local state before showing the editor.
        // This prevents the editor from flashing empty before local content loads.
        localSynced.then(() => setLocalReady(true));

        prov.on('sync', (isSynced) => setSynced(isSynced));
        prov.on('status', ({ status }) => setConnected(status === 'connected'));

        setYdoc(doc);
        setProvider(prov);

        return () => {
            prov.disconnect();
            prov._idbPersistence?.destroy();
            doc.destroy();
            setYdoc(null);
            setProvider(null);
            setSynced(false);
            setConnected(false);
            setLocalReady(false);
        };
    }, [sessionId]);

    return { ydoc, provider, synced, connected, localReady };
}