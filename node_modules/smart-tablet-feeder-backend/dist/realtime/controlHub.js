"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.attachControlHub = attachControlHub;
const ws_1 = require("ws");
const clients = new Map();
let latestState = null;
function attachControlHub(server) {
    const hub = new ws_1.WebSocketServer({ server, path: '/ws/control' });
    hub.on('connection', (socket) => {
        clients.set(socket, 'viewer');
        socket.send(JSON.stringify({ type: 'connection:ready', payload: latestState }));
        socket.on('message', (raw) => {
            try {
                const message = JSON.parse(raw.toString());
                if (message.type === 'control:hello' && message.role) {
                    clients.set(socket, message.role);
                    return;
                }
                if (message.type === 'simulation:state') {
                    if (clients.get(socket) !== 'desktop')
                        return;
                    latestState = message.payload;
                    broadcast({ type: 'simulation:state', payload: latestState });
                    return;
                }
                if (message.type === 'control:command' && clients.get(socket) === 'mobile') {
                    broadcast({ type: 'control:command', payload: message.payload });
                }
            }
            catch {
                socket.send(JSON.stringify({ type: 'simulation:error', payload: 'Invalid control message' }));
            }
        });
        socket.on('close', () => clients.delete(socket));
    });
}
function broadcast(message) {
    const serialized = JSON.stringify(message);
    for (const socket of clients.keys())
        if (socket.readyState === ws_1.WebSocket.OPEN)
            socket.send(serialized);
}
//# sourceMappingURL=controlHub.js.map