import { useEffect, useState } from 'react';
import { AlertTriangle, Gauge, Link2, Pause, Play, RotateCw, ShieldAlert, Square, Wifi, WifiOff } from 'lucide-react';
import { createControlSync, type ControlCommand, type ControlSnapshot } from '../services/controlSync';

const INITIAL_STATE: ControlSnapshot = {
  systemState: 'READY', isRunning: false, emergencyStopActive: false, totalDispensed: 0, totalFailed: 0,
  target: 50, speed: 10, interval: 2, motor: { currentSlot: 1, currentAngle: 0, speed: 0, state: 'IDLE' },
  sensors: { home: 'ACTIVE', tabletDetected: 'NOT_DETECTED', slotOccupied: 'OCCUPIED', jammed: 'CLEAR' }, events: [], simTime: new Date().toISOString(),
};

export function MobileControlPage() {
  const [state, setState] = useState(INITIAL_STATE);
  const [connected, setConnected] = useState(false);
  const [confirmStop, setConfirmStop] = useState(false);
  const [sync, setSync] = useState<ReturnType<typeof createControlSync> | null>(null);

  useEffect(() => {
    const connection = createControlSync('mobile', { onState: setState, onConnection: setConnected });
    setSync(connection);
    return () => connection.close();
  }, []);

  const send = (command: ControlCommand) => sync?.send(command);
  const remaining = Math.max(0, state.target - state.totalDispensed);
  const progress = state.target > 0 ? Math.min(100, Math.round((state.totalDispensed / state.target) * 100)) : 0;
  const status = state.emergencyStopActive ? 'EMERGENCY STOP' : state.isRunning ? 'RUNNING' : state.systemState;

  return <main className="mobile-control min-h-screen overflow-y-auto">
    <div className="mobile-frame">
      <header className="mobile-header"><div><span className="mobile-kicker">REMOTE OPERATOR // 01</span><h1>TABLET FEEDER</h1></div><div className={connected ? 'mobile-link live' : 'mobile-link'}>{connected ? <Wifi size={15} /> : <WifiOff size={15} />} {connected ? 'CONNECTED' : 'OFFLINE'}</div></header>
      {!connected && <div className="mobile-banner warning"><AlertTriangle size={16} /> CONNECTION LOST · SIMULATION CONTINUES ON HOST</div>}
      <section className="mobile-status"><div><span className="mobile-label">MACHINE STATUS</span><strong className={state.emergencyStopActive ? 'danger-text' : ''}>{status}</strong></div><div className="status-glyph"><Gauge size={24} /><span>SLOT P{state.motor.currentSlot}</span></div></section>

      <section className="mobile-hero-stat"><span className="mobile-label">DISPENSING CONTROL</span><div className="mobile-count"><strong>{state.totalDispensed}</strong><span>/ {state.target}</span></div><div className="mobile-progress"><span style={{ width: `${progress}%` }} /></div><div className="mobile-stat-row"><span>{progress}% COMPLETE</span><span>{remaining} REMAINING</span></div></section>

      <section className="mobile-grid">
        <label><span className="mobile-label">TARGET TABLETS</span><select value={state.target} onChange={(event) => send({ type: 'parameter:target', value: Number(event.target.value) })}><option value={10}>10</option><option value={25}>25</option><option value={50}>50</option><option value={100}>100</option><option value={250}>250</option></select></label>
        <label><span className="mobile-label">FEEDING SPEED</span><select value={state.speed} onChange={(event) => send({ type: 'parameter:speed', value: Number(event.target.value) })}><option value={20}>20 RPM · SLOW</option><option value={40}>40 RPM · NORMAL</option><option value={60}>60 RPM · FAST</option><option value={80}>80 RPM</option><option value={100}>100 RPM</option></select></label>
        <label><span className="mobile-label">DISPENSING INTERVAL</span><select value={state.interval} onChange={(event) => send({ type: 'parameter:interval', value: Number(event.target.value) })}><option value={0.5}>0.5 SEC</option><option value={1}>1 SEC</option><option value={2}>2 SEC</option><option value={3}>3 SEC</option><option value={5}>5 SEC</option><option value={10}>10 SEC</option></select></label>
        <div className="metric"><span className="mobile-label">REJECTED</span><strong>{state.totalFailed}</strong></div>
      </section>

      <section className="mobile-actions"><button className="action start" onClick={() => send({ type: state.isRunning ? 'simulation:pause' : 'simulation:start' })} disabled={state.emergencyStopActive}>{state.isRunning ? <Pause size={20} /> : <Play size={20} />} {state.isRunning ? 'PAUSE' : 'START'}</button><button className="action stop" onClick={() => send({ type: 'simulation:stop' })}><Square size={18} /> STOP</button><button className="action emergency" onClick={() => setConfirmStop(true)}><ShieldAlert size={18} /> EMERGENCY STOP</button></section>

      <section className="mobile-panel"><div className="panel-heading"><span>LIVE FEEDER STATUS</span><RotateCw size={16} className={state.isRunning ? 'spin' : ''} /></div><div className="readout-grid"><div><span>ROTATION</span><strong>{state.motor.currentAngle.toFixed(0)}°</strong></div><div><span>ACTIVE SLOT</span><strong>P{state.motor.currentSlot}</strong></div><div><span>SENSOR</span><strong>{state.sensors.tabletDetected}</strong></div><div><span>HOPPER</span><strong>{state.sensors.slotOccupied}</strong></div></div></section>
      <section className="mobile-panel"><div className="panel-heading"><span>RECENT EVENTS</span><Link2 size={15} /></div>{state.events.length === 0 ? <p className="empty-events">Waiting for host telemetry...</p> : state.events.slice(0, 4).map((event) => <div className="mobile-event" key={event.id}><span className={event.severity === 'ERROR' || event.severity === 'CRITICAL' ? 'event-dot alert' : 'event-dot'} />{event.description}</div>)}</section>
      <footer className="mobile-footer">HOST STATE · {new Date(state.simTime).toLocaleTimeString()} · SHARED CONTROL CHANNEL</footer>
    </div>
    {confirmStop && <div className="mobile-dialog-backdrop"><div className="mobile-dialog"><ShieldAlert size={26} /><h2>EMERGENCY STOP?</h2><p>This will immediately stop the feeder simulation.</p><div><button onClick={() => setConfirmStop(false)}>CANCEL</button><button className="danger-button" onClick={() => { send({ type: 'simulation:emergency-stop' }); setConfirmStop(false); }}>EMERGENCY STOP</button></div></div></div>}
  </main>;
}