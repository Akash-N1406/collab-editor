import { useEffect, useRef } from 'react';

/**
 * AwarenessLayer
 *
 * This component has NO visible DOM output of its own.
 * It works entirely by calling Monaco's decoration APIs
 * to paint remote cursors directly onto the editor canvas.
 *
 * Props:
 *   editor   — the Monaco editor instance (from onMount)
 *   monaco   — the Monaco namespace (from onMount)
 *   provider — the y-websocket WebsocketProvider
 *   users    — array from useAwareness hook
 *   localUser — { name, color } for the current user
 */
export function AwarenessLayer({ editor, monaco, provider, users, localUser }) {
    // decorationIds holds the Monaco decoration IDs currently applied.
    // We must track these to remove/replace them on each update —
    // Monaco decorations are immutable; you can't edit them, only replace.
    const decorationIdsRef = useRef([]);

    // ─── JOB 1: Publish local cursor position to awareness ───────────────────
    useEffect(() => {
        if (!editor || !provider) return;

        const disposable = editor.onDidChangeCursorSelection((e) => {
            const selection = e.selection;

            // Convert Monaco's selection object into a plain serialisable object.
            // Yjs awareness state must be JSON-serialisable — no class instances.
            provider.awareness.setLocalStateField('cursor', {
                anchor: {
                    line: selection.startLineNumber,
                    column: selection.startColumn,
                },
                head: {
                    line: selection.endLineNumber,
                    column: selection.endColumn,
                },
                // Whether there's an actual range selected vs just a caret
                hasSelection: !selection.isEmpty(),
            });
        });

        // Also clear our cursor from awareness when we leave
        return () => {
            disposable.dispose();
            provider.awareness.setLocalStateField('cursor', null);
        };
    }, [editor, provider]);

    // ─── JOB 2: Render remote cursors as Monaco decorations ──────────────────
    useEffect(() => {
        if (!editor || !monaco) return;

        // Filter to remote users only who have cursor data
        const remoteUsers = users.filter(u => !u.isLocal && u.cursor);

        // Build one decoration per remote user.
        // Monaco decorations are objects with a { range, options } shape.
        const newDecorations = remoteUsers.flatMap((user) => {
            const { cursor, name, color } = user;
            const decorations = [];

            // ── Cursor line decoration (the blinking caret line) ──
            // This is a "before content" CSS injection — Monaco lets us inject
            // arbitrary CSS via the `before` content option on a decoration.
            decorations.push({
                range: new monaco.Range(
                    cursor.anchor.line,
                    cursor.anchor.column,
                    cursor.anchor.line,
                    cursor.anchor.column,
                ),
                options: {
                    // className targets the entire line's text area
                    className: `remote-cursor-${user.clientId}`,
                    // beforeContentClassName injects a pseudo-element BEFORE the character
                    // at the cursor position — this is the vertical blinking bar
                    beforeContentClassName: `remote-cursor-caret`,
                    // stickiness controls how the decoration moves when text is inserted
                    // at its edges. NEVER_GROWS_WHEN_TYPED_AT_START means the cursor
                    // decoration doesn't expand when the user types at that position.
                    stickiness: monaco.editor.TrackedRangeStickiness.NeverGrowsWhenTypedAt,
                },
            });

            // ── Selection highlight decoration (the colored range background) ──
            if (cursor.hasSelection) {
                decorations.push({
                    range: new monaco.Range(
                        cursor.anchor.line,
                        cursor.anchor.column,
                        cursor.head.line,
                        cursor.head.column,
                    ),
                    options: {
                        className: `remote-selection-${user.clientId}`,
                        stickiness: monaco.editor.TrackedRangeStickiness.NeverGrowsWhenTypedAt,
                    },
                });
            }

            // ── Name label decoration (the floating "Alice" tooltip above cursor) ──
            decorations.push({
                range: new monaco.Range(
                    cursor.anchor.line,
                    cursor.anchor.column,
                    cursor.anchor.line,
                    cursor.anchor.column,
                ),
                options: {
                    // afterContentClassName with a data attribute lets us show the name
                    // via CSS content: attr(data-username) — but Monaco doesn't support
                    // data attributes directly, so we use a fixed CSS class per user
                    // and inject a <style> tag with the username as content (see below).
                    afterContentClassName: `remote-cursor-label-${user.clientId}`,
                    stickiness: monaco.editor.TrackedRangeStickiness.NeverGrowsWhenTypedAt,
                },
            });

            return decorations;
        });

        // deltaDecorations is Monaco's API for atomically swapping decorations.
        // Pass in old IDs to remove, new decorations to add.
        // It returns the new IDs so we can remove them on the next update.
        decorationIdsRef.current = editor.deltaDecorations(
            decorationIdsRef.current,
            newDecorations,
        );

        // ── Inject per-user CSS for colors ──
        // Monaco's className system applies CSS classes to DOM elements inside
        // the editor. We inject a <style> tag with one rule per remote user
        // that sets their unique color.
        injectCursorStyles(remoteUsers);

        // Cleanup: remove all decorations when component unmounts
        return () => {
            decorationIdsRef.current = editor.deltaDecorations(
                decorationIdsRef.current,
                [], // empty = remove all
            );
        };
    }, [editor, monaco, users]); // re-run whenever users array changes

    // This component renders nothing into the React tree —
    // it works entirely through Monaco's imperative decoration API.
    return null;
}

// ─── CSS Injection Helper ───────────────────────────────────────────────────
//
// Monaco renders its editor content in a shadow-DOM-like container.
// To style decorations with per-user colors, we inject a <style> tag
// into the document head with CSS rules keyed by clientId.
// We reuse the same <style> tag on each update to avoid accumulation.

const STYLE_TAG_ID = 'collab-awareness-styles';

function injectCursorStyles(remoteUsers) {
    let styleTag = document.getElementById(STYLE_TAG_ID);
    if (!styleTag) {
        styleTag = document.createElement('style');
        styleTag.id = STYLE_TAG_ID;
        document.head.appendChild(styleTag);
    }

    const css = remoteUsers.map(({ clientId, color, name }) => {
        // Lighten the user's color for the selection background
        const selectionBg = hexToRgba(color, 0.20);
        const cursorBg = hexToRgba(color, 0.90);

        return `
      /* Cursor caret — the thin vertical blinking line */
      .remote-cursor-${clientId}::before {
        content: '';
        position: absolute;
        width: 2px;
        height: 1.2em;
        background: ${color};
        z-index: 10;
        animation: collab-blink 1.2s ease-in-out infinite;
      }

      /* Selection highlight */
      .remote-selection-${clientId} {
        background: ${selectionBg};
        border-radius: 2px;
      }

      /* Name label — appears above the cursor line */
      .remote-cursor-label-${clientId}::after {
        content: '${sanitizeName(name)}';
        position: absolute;
        top: -1.4em;
        left: 0;
        background: ${cursorBg};
        color: #fff;
        font-size: 10px;
        font-family: var(--vscode-font-family, monospace);
        padding: 1px 5px;
        border-radius: 3px;
        white-space: nowrap;
        pointer-events: none;
        z-index: 20;
        line-height: 1.4;
      }
    `;
    }).join('\n');

    // Add the blink keyframe once
    const keyframes = `
    @keyframes collab-blink {
      0%, 100% { opacity: 1; }
      50%       { opacity: 0; }
    }
  `;

    styleTag.textContent = keyframes + css;
}

// ─── Utility: hex color → rgba string ──────────────────────────────────────
function hexToRgba(hex, alpha) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// Prevent CSS injection attacks via username
// (someone could set their name to "} body { display:none }")
function sanitizeName(name) {
    return String(name).replace(/['"\\]/g, '').slice(0, 20);
}