import { useEffect, useState } from 'react';

/**
 * Subscribes to awareness changes and returns a list of
 * all connected users' states (name, color, cursor position).
 */
export function useAwareness(provider) {
    const [users, setUsers] = useState([]);

    useEffect(() => {
        if (!provider) return;

        const update = () => {
            const states = [...provider.awareness.getStates().entries()];
            const clients = states
                .filter(([, state]) => state?.user)
                .map(([clientId, state]) => ({
                    clientId,
                    ...state.user,
                    cursor: state.cursor,
                    isLocal: clientId === provider.awareness.clientID,
                }));
            setUsers(clients);
        };

        provider.awareness.on('change', update);
        update(); // initial state

        return () => provider.awareness.off('change', update);
    }, [provider]);

    return users;
}