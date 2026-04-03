import { nanoid } from 'nanoid';

const sessions = new Map();
// sessions: Map<id, { id, language, createdAt, name }>

export function setupSessionRoutes(app) {
    // Create a new session
    app.post('/session', (req, res) => {
        const { language = 'javascript', name = 'Untitled' } = req.body;
        const id = nanoid(10);          // e.g. "V1StGXR8_Z"
        sessions.set(id, { id, language, name, createdAt: Date.now() });
        res.json({ id, language, name });
    });

    // Check if a session exists (before WS connection)
    app.get('/session/:id', (req, res) => {
        const session = sessions.get(req.params.id);
        if (!session) return res.status(404).json({ error: 'Session not found' });
        res.json(session);
    });

    // List all active sessions (optional/debug)
    app.get('/sessions', (req, res) => {
        res.json([...sessions.values()]);
    });
}