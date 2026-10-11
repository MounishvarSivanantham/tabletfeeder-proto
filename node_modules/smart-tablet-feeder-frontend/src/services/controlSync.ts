export type ControlRole = 'desktop' | 'mobile' | 'viewer';
export type ControlCommand =
  | { type: 'simulation:start' } | { type: 'simulation:pause' } | { type: 'simulation:resume' }
  | { type: 'simulation:stop' } | { type: 'simulation:emergency-stop' } | { type: 'simulation:reset' }
  | { type: 'parameter:speed'; value: number } | { type: 'parameter:interval'; value: number }
  | { type: 'parameter:target'; value: number };

export interface ControlSnapshot {
  systemState: string; isRunning: boolean; emergencyStopActive: boolean;
  totalDispensed: number; totalFailed: number; target: number; speed: number; interval: number;
  motor: { currentSlot: number; currentAngle: number; speed: number; state: string };
  sensors: { home: string; tabletDetected: string; slotOccupied: string; jammed: string };
  events: Array<{ id: string; timestamp: string; description: string; severity: string }>;
  simTime: string;
}

interface ControlCallbacks { onState?: (state: ControlSnapshot) => void; onCommand?: (command: ControlCommand) => void; onConnection?: (connected: boolean) => void; }

export function createControlSync(role: ControlRole, callbacks: ControlCallbacks) {
  let socket: WebSocket | null = null;
  let reconnectTimer: number | undefined;
  let closed = false;
  const connect = () => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const env = (import.meta as ImportMeta & { env?: { VITE_API_URL?: string } }).env;
    const apiHost = (env?.VITE_API_URL ?? `${protocol}//${window.location.hostname}:3001`).replace(/^http/, 'ws');
    socket = new WebSocket(`${apiHost}/ws/control`);
    socket.addEventListener('open', () => { callbacks.onConnection?.(true); socket?.send(JSON.stringify({ type: 'control:hello', role })); });
    socket.addEventListener('message', (event) => {
      const message = JSON.parse(event.data) as { type: string; payload?: ControlSnapshot | ControlCommand };
      if ((message.type === 'simulation:state' || message.type === 'connection:ready') && message.payload) callbacks.onState?.(message.payload as ControlSnapshot);
      if (message.type === 'control:command') callbacks.onCommand?.(message.payload as ControlCommand);
    });
    socket.addEventListener('close', () => { callbacks.onConnection?.(false); if (!closed) reconnectTimer = window.setTimeout(connect, 2000); });
  };
  connect();
  return {
    send(command: ControlCommand) { if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify({ type: 'control:command', payload: command })); },
    publish(state: ControlSnapshot) { if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify({ type: 'simulation:state', payload: state })); },
    close() { closed = true; if (reconnectTimer) window.clearTimeout(reconnectTimer); socket?.close(); },
  };
}