import { useState } from 'react';

const SERVER = 'http://localhost:4000';

const LANGUAGES = ['javascript', 'typescript', 'python', 'rust', 'go', 'java', 'cpp', 'html', 'css'];

const s = {
    wrap: {
        background: '#252526', borderRadius: 12, padding: 32, width: 360,
        boxSizing: 'border-box', color: '#ccc', fontFamily: 'monospace'
    },
    title: { color: '#fff', fontSize: 20, marginBottom: 24, fontWeight: 600 },
    label: { fontSize: 12, color: '#888', marginBottom: 4, display: 'block' },
    input: {
        width: '100%', background: '#1e1e1e', border: '1px solid #444',
        borderRadius: 6, padding: '8px 10px', color: '#fff', fontSize: 14,
        boxSizing: 'border-box', outline: 'none'
    },
    select: {
        width: '100%', background: '#1e1e1e', border: '1px solid #444',
        borderRadius: 6, padding: '8px 10px', color: '#fff', fontSize: 14,
        boxSizing: 'border-box', outline: 'none'
    },
    btn: {
        width: '100%', padding: '10px', borderRadius: 6, border: 'none',
        background: '#0e639c', color: '#fff', fontSize: 14,
        cursor: 'pointer', marginTop: 8
    },
    btnSec: {
        width: '100%', padding: '10px', borderRadius: 6,
        border: '1px solid #444', background: 'transparent',
        color: '#ccc', fontSize: 14, cursor: 'pointer', marginTop: 8
    },
    error: { color: '#EF4444', fontSize: 12, marginTop: 6 },
    field: { marginBottom: 16 },
};

export function SessionGate({ onJoin }) {
    const [mode, setMode] = useState('home');
    const [sessId, setSessId] = useState('');
    const [language, setLanguage] = useState('javascript');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    async function createSession() {
        setLoading(true);
        try {
            const res = await fetch(`${SERVER}/session`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ language }),
            });
            if (!res.ok) throw new Error('Server error');
            const { id } = await res.json();
            onJoin(id, language);
        } catch (e) {
            setError('Could not reach server. Is it running on :4000?');
        } finally {
            setLoading(false);
        }
    }

    async function joinSession() {
        if (!sessId.trim()) return setError('Enter a session ID');
        setLoading(true);
        setError('');
        try {
            const res = await fetch(`${SERVER}/session/${sessId.trim()}`);
            if (!res.ok) throw new Error('Not found');
            const { language: lang } = await res.json();
            onJoin(sessId.trim(), lang);
        } catch {
            setError('Session not found. Check the ID.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div style={s.wrap}>
            <div style={s.title}>Collab Editor</div>

            {mode === 'home' && (
                <>
                    <button style={s.btn} onClick={() => setMode('create')}>
                        New session
                    </button>
                    <button style={s.btnSec} onClick={() => setMode('join')}>
                        Join existing session
                    </button>
                </>
            )}

            {mode === 'create' && (
                <>
                    <div style={s.field}>
                        <label style={s.label}>Language</label>
                        <select style={s.select} value={language}
                            onChange={e => setLanguage(e.target.value)}>
                            {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
                        </select>
                    </div>
                    {error && <div style={s.error}>{error}</div>}
                    <button style={s.btn} onClick={createSession} disabled={loading}>
                        {loading ? 'Creating…' : 'Create session'}
                    </button>
                    <button style={s.btnSec} onClick={() => { setMode('home'); setError(''); }}>
                        Back
                    </button>
                </>
            )}

            {mode === 'join' && (
                <>
                    <div style={s.field}>
                        <label style={s.label}>Session ID</label>
                        <input style={s.input} value={sessId} placeholder="e.g. V1StGXR8_Z"
                            onChange={e => setSessId(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && joinSession()} />
                    </div>
                    {error && <div style={s.error}>{error}</div>}
                    <button style={s.btn} onClick={joinSession} disabled={loading}>
                        {loading ? 'Joining…' : 'Join session'}
                    </button>
                    <button style={s.btnSec} onClick={() => { setMode('home'); setError(''); setSessId(''); }}>
                        Back
                    </button>
                </>
            )}
        </div>
    );
}