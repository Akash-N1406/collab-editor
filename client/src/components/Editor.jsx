import { useState, useEffect, useRef } from 'react';
import MonacoEditor from '@monaco-editor/react';
import { AwarenessLayer } from './AwarenessLayer';
import { useAwareness } from '../hooks/useAwareness';

export function Editor({ ydoc, provider, language, localUser }) {
    const [editorInstance, setEditorInstance] = useState(null);
    const [monacoInstance, setMonacoInstance] = useState(null);
    const bindingRef = useRef(null);

    const users = useAwareness(provider); // ← subscribe to all remote users

    const handleEditorMount = async (editor, monaco) => {
        setEditorInstance(editor);
        setMonacoInstance(monaco);

        if (!ydoc || !provider) return;

        const ytext = ydoc.getText('monaco');
        const { MonacoBinding } = await import('y-monaco');

        bindingRef.current = new MonacoBinding(
            ytext,
            editor.getModel(),
            new Set([editor]),
            provider.awareness,
        );
    };

    useEffect(() => () => bindingRef.current?.destroy(), []);

    return (
        <>
            <MonacoEditor
                height="100%"
                language={language}
                theme="vs-dark"
                onMount={handleEditorMount}
                options={{
                    fontSize: 14,
                    minimap: { enabled: false },
                    automaticLayout: true,
                    scrollBeyondLastLine: false,
                }}
            />

            {/* AwarenessLayer renders null — it's a side-effect component
          that only talks to Monaco's decoration API */}
            <AwarenessLayer
                editor={editorInstance}
                monaco={monacoInstance}
                provider={provider}
                users={users}
                localUser={localUser}
            />
        </>
    );
}