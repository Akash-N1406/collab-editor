import { useState } from 'react';
import { SessionGate } from './components/SessionGate';
import { Editor } from './components/Editor';
import { Sidebar } from './components/Sidebar';
import { useYjs } from './hooks/useYjs';
import { useAwareness } from './hooks/useAwareness';

const USER_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];
const myColor = USER_COLORS[Math.floor(Math.random() * USER_COLORS.length)];
const myName = `User-${Math.floor(Math.random() * 1000)}`;

function getSessionFromURL() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('session');
    const language = params.get('lang') ?? 'javascript';
    return id ? { id, language } : null;
}

export default function App() {
    const [session, setSession] = useState(() => getSessionFromURL());

    const { ydoc, provider, synced, connected, localReady } = useYjs(
        session?.id ?? null,
        { name: myName, color: myColor }
    );

    const users = useAwareness(provider);

    // ── No session yet → show gate ──────────────────────────────────────────
    if (!session) {
        return (
            <div style={{
                height: '100vh',
                background: '#1e1e1e',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
            }}>
                <SessionGate onJoin={(id, language) => setSession({ id, language })} />
            </div>
        );
    }

    // ── Session chosen but not yet loaded from IndexedDB ────────────────────
    if (!ydoc || !provider || !localReady) {
        return (
            <div style={{
                height: '100vh',
                background: '#1e1e1e',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 12,
            }}>
                <div style={{
                    width: 32,
                    height: 32,
                    border: '3px solid #333',
                    borderTop: '3px solid #0e639c',
                    borderRadius: '50%',
                    animation: 'spin 0.8s linear infinite',
                }} />
                <div style={{ color: '#555', fontSize: 13 }}>Loading session…</div>
                <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            </div>
        );
    }

    // ── Status pill values ───────────────────────────────────────────────────
    const statusText = !connected ? '✕ offline — edits saved locally'
        : !synced ? '◌ syncing with server…'
            : '● synced';
    const statusColor = !connected ? '#F59E0B'
        : !synced ? '#888'
            : '#10B981';

    // ── Main editor layout ───────────────────────────────────────────────────
    return (
        <div style={{
            display: 'flex',
            height: '100vh',
            background: '#1e1e1e',
            overflow: 'hidden',
            position: 'relative',
        }}>

            {/* Status pill */}
            <div style={{
                position: 'absolute',
                top: 8,
                left: '50%',
                transform: 'translateX(-50%)',
                zIndex: 100,
                background: '#252526',
                borderRadius: 20,
                padding: '2px 14px',
                fontSize: 11,
                color: statusColor,
                border: '1px solid #333',
                whiteSpace: 'nowrap',
                pointerEvents: 'none',
            }}>
                {statusText}
            </div>

            {/* Editor */}
            <div style={{ flex: 1, minWidth: 0 }}>
                <Editor
                    ydoc={ydoc}
                    provider={provider}
                    language={session.language}
                    localUser={{ name: myName, color: myColor }}
                />
            </div>

            {/* Sidebar */}
            <Sidebar
                users={users}
                sessionId={session.id}
                language={session.language}
            />

        </div>
    );
}