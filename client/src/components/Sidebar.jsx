import { useState } from 'react';

export function Sidebar({ users, sessionId, language }) {
    const [copied, setCopied] = useState(false);

    const shareUrl = `${window.location.origin}?session=${sessionId}&lang=${language}`;

    function copyLink() {
        navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }

    return (
        <div style={{
            width: 200, background: '#252526', padding: 16,
            display: 'flex', flexDirection: 'column', gap: 16,
            borderLeft: '1px solid #333', color: '#ccc',
            fontSize: 13, flexShrink: 0,
        }}>

            {/* Session info */}
            <div>
                <div style={{ fontSize: 11, color: '#888', marginBottom: 6, letterSpacing: 1 }}>
                    SESSION
                </div>
                <code style={{
                    fontSize: 11, background: '#1e1e1e', padding: '4px 8px',
                    borderRadius: 4, display: 'block', wordBreak: 'break-all', color: '#9cdcfe',
                }}>
                    {sessionId}
                </code>
                <button onClick={copyLink} style={{
                    display: 'block', marginTop: 8, width: '100%',
                    background: copied ? '#10B981' : '#0e639c',
                    color: '#fff', border: 'none', borderRadius: 4,
                    padding: '6px 8px', cursor: 'pointer', fontSize: 12,
                    transition: 'background 0.2s',
                }}>
                    {copied ? '✓ Copied!' : 'Copy invite link'}
                </button>
            </div>

            {/* Participants */}
            <div>
                <div style={{ fontSize: 11, color: '#888', marginBottom: 6, letterSpacing: 1 }}>
                    PARTICIPANTS ({users.length})
                </div>
                {users.map(u => (
                    <div key={u.clientId} style={{
                        display: 'flex', alignItems: 'center',
                        gap: 8, marginBottom: 6,
                    }}>
                        <div style={{
                            width: 8, height: 8, borderRadius: '50%',
                            background: u.color, flexShrink: 0,
                            boxShadow: `0 0 4px ${u.color}`,
                        }} />
                        <span style={{
                            color: u.isLocal ? '#fff' : '#ccc',
                            fontStyle: u.isLocal ? 'normal' : 'italic',
                            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                        }}>
                            {u.name}{u.isLocal ? ' (you)' : ''}
                        </span>
                    </div>
                ))}
                {users.length === 0 && (
                    <div style={{ color: '#555', fontSize: 12 }}>No one else here yet</div>
                )}
            </div>

            {/* Language badge */}
            <div style={{ marginTop: 'auto' }}>
                <div style={{ fontSize: 11, color: '#888', marginBottom: 4, letterSpacing: 1 }}>
                    LANGUAGE
                </div>
                <span style={{
                    background: '#1e1e1e', border: '1px solid #444',
                    borderRadius: 4, padding: '3px 8px', fontSize: 12, color: '#ce9178',
                }}>
                    {language}
                </span>
            </div>

        </div>
    );
}