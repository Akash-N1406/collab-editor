import { createServer } from 'http';
import express from 'express';
import cors from 'cors';
import { WebSocketServer } from 'ws';
import { setupSessionRoutes } from './sessionManager.js';
import { setupWSServer } from './wsServer.js';

const app = express();
app.use(cors());
app.use(express.json());

// REST API for session management
setupSessionRoutes(app);

const httpServer = createServer(app);

// WebSocket server shares the same HTTP server
const wss = new WebSocketServer({ server: httpServer });
setupWSServer(wss);

const PORT = process.env.PORT || 4000;
httpServer.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});