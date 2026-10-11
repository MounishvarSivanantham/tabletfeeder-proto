import type { Server as HttpServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';

export type ControlRole = 'desktop' | 'mobile' | 'viewer';
export type ControlCommand =
  | { type: 'simulation:start' }
  | { type: 'simulation:pause' }
  | { type: 'simulation:resume' }
  | { type: 'simulation:stop' }
  | { type: 'simulation:emergency-stop' }
  | { type: 'simulation:reset' }
  | { type: 'parameter:speed'; value: number }
  | { type: 'parameter:interval'; value: number }
  | { type: 'parameter:target'; value: number };

interface ClientMessage { type: 'control:hello' | 'simulation:state' | 'control:command'; role?: ControlRole; payload?: unknown; }
const clients = new Map<WebSocket, ControlRole>();
let latestState: unknown = null;

export function attachControlHub(server: HttpServer): void {
  const hub = new WebSocketServer({ server, path: '/ws/control' });
  hub.on('connection', (socket) => {
    clients.set(socket, 'viewer');
    socket.send(JSON.stringify({ type: 'connection:ready', payload: latestState }));
    socket.on('message', (raw) => {
      try {
        const message = JSON.parse(raw.toString()) as ClientMessage;
        if (message.type === 'control:hello' && message.role) { clients.set(socket, message.role); return; }
        if (message.type === 'simulation:state') {
          if (clients.get(socket) !== 'desktop') return;
          latestState = message.payload;
          broadcast({ type: 'simulation:state', payload: latestState });
          return;
        }
        if (message.type === 'control:command' && clients.get(socket) === 'mobile') {
          broadcast({ type: 'control:command', payload: message.payload });
        }
      } catch { socket.send(JSON.stringify({ type: 'simulation:error', payload: 'Invalid control message' })); }
    });
    socket.on('close', () => clients.delete(socket));
  });
}

function broadcast(message: Record<string, unknown>): void {
  const serialized = JSON.stringify(message);
  for (const socket of clients.keys()) if (socket.readyState === WebSocket.OPEN) socket.send(serialized);
}