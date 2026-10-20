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

  return (
    <main className="min-h-screen bg-white text-black font-body overflow-y-auto p-4 sm:p-6 select-none relative">
      <div className="max-w-md mx-auto space-y-6">
        {/* Header */}
        <header className="border-b-4 border-black pb-4 flex items-center justify-between">
          <div>
            <span className="font-mono text-[10px] font-bold tracking-widest uppercase text-[#525252] block">
              REMOTE OPERATOR // 01
            </span>
            <h1 className="font-serif font-black text-2xl uppercase tracking-tight text-black">
              TABLET FEEDER
            </h1>
          </div>
          <div className="flex items-center gap-1.5 font-mono text-xs font-bold border-2 border-black px-2.5 py-1 bg-white">
            {connected ? <Wifi size={14} strokeWidth={1.5} /> : <WifiOff size={14} strokeWidth={1.5} />}
            <span>{connected ? 'CONNECTED' : 'OFFLINE'}</span>
          </div>
        </header>

        {!connected && (
          <div className="border-2 border-black bg-black text-white p-3 font-mono text-xs flex items-center gap-2">
            <AlertTriangle size={15} strokeWidth={1.5} />
            <span>CONNECTION LOST • SIMULATION CONTINUES ON HOST</span>
          </div>
        )}

        {/* Status Section */}
        <section className="border-2 border-black p-4 flex items-center justify-between bg-white">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#525252] block">
              MACHINE STATUS
            </span>
            <strong className="font-serif font-black text-xl uppercase tracking-tight block mt-0.5">
              {status}
            </strong>
          </div>
          <div className="text-right font-mono text-xs font-bold border-l-2 border-black pl-4">
            <Gauge size={22} strokeWidth={1.5} className="ml-auto mb-1 text-black" />
            <span>SLOT P{state.motor.currentSlot}</span>
          </div>
        </section>

        {/* Hero Dispense Progress Card (DNA: Inverted black section) */}
        <section className="bg-black text-white p-6 border-2 border-black relative overflow-hidden">
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-white/70 block">
            DISPENSING CONTROL REGISTER
          </span>
          <div className="flex items-baseline gap-2 my-2">
            <strong className="font-serif font-black text-5xl leading-none">{state.totalDispensed}</strong>
            <span className="font-mono text-lg text-white/70">/ {state.target}</span>
          </div>
          <div className="h-2.5 w-full bg-white/20 border border-white my-3">
            <div className="h-full bg-white transition-all duration-100" style={{ width: `${progress}%` }} />
          </div>
          <div className="flex justify-between font-mono text-xs text-white/80 pt-1">
            <span>{progress}% COMPLETE</span>
            <span>{remaining} REMAINING</span>
          </div>
        </section>

        {/* Control Grid Options */}
        <section className="grid grid-cols-2 gap-3 text-xs font-mono">
          <label className="border-2 border-black p-3 flex flex-col justify-between bg-white">
            <span className="text-[10px] font-bold uppercase text-[#525252] block mb-2">TARGET TABLETS</span>
            <select
              value={state.target}
              onChange={(e) => send({ type: 'parameter:target', value: Number(e.target.value) })}
              className="bg-white border-b-2 border-black font-mono font-bold text-sm outline-none w-full py-1"
            >
              <option value={10}>10 UNITS</option>
              <option value={25}>25 UNITS</option>
              <option value={50}>50 UNITS</option>
              <option value={100}>100 UNITS</option>
              <option value={250}>250 UNITS</option>
            </select>
          </label>

          <label className="border-2 border-black p-3 flex flex-col justify-between bg-white">
            <span className="text-[10px] font-bold uppercase text-[#525252] block mb-2">FEEDING SPEED</span>
            <select
              value={state.speed}
              onChange={(e) => send({ type: 'parameter:speed', value: Number(e.target.value) })}
              className="bg-white border-b-2 border-black font-mono font-bold text-sm outline-none w-full py-1"
            >
              <option value={20}>20 RPM (SLOW)</option>
              <option value={40}>40 RPM (NOMINAL)</option>
              <option value={60}>60 RPM (RAPID)</option>
              <option value={80}>80 RPM</option>
              <option value={100}>100 RPM</option>
            </select>
          </label>

          <label className="border-2 border-black p-3 flex flex-col justify-between bg-white">
            <span className="text-[10px] font-bold uppercase text-[#525252] block mb-2">INTERVAL</span>
            <select
              value={state.interval}
              onChange={(e) => send({ type: 'parameter:interval', value: Number(e.target.value) })}
              className="bg-white border-b-2 border-black font-mono font-bold text-sm outline-none w-full py-1"
            >
              <option value={0.5}>0.5 SEC</option>
              <option value={1}>1.0 SEC</option>
              <option value={2}>2.0 SEC</option>
              <option value={3}>3.0 SEC</option>
              <option value={5}>5.0 SEC</option>
              <option value={10}>10.0 SEC</option>
            </select>
          </label>

          <div className="border-2 border-black p-3 flex flex-col justify-between bg-white">
            <span className="text-[10px] font-bold uppercase text-[#525252] block mb-1">REJECTED</span>
            <strong className="font-serif font-black text-3xl">{state.totalFailed}</strong>
          </div>
        </section>

        {/* Primary Actions */}
        <section className="space-y-3 pt-2">
          <button
            onClick={() => send({ type: state.isRunning ? 'simulation:pause' : 'simulation:start' })}
            disabled={state.emergencyStopActive}
            className="btn-primary w-full min-h-[48px] text-sm flex items-center justify-center gap-2"
          >
            {state.isRunning ? <><Pause size={18} strokeWidth={1.5} /> PAUSE FEEDER</> : <><Play size={18} strokeWidth={1.5} /> START FEEDER</>}
          </button>

          <button
            onClick={() => send({ type: 'simulation:stop' })}
            className="btn-secondary w-full min-h-[48px] text-sm flex items-center justify-center gap-2"
          >
            <Square size={16} strokeWidth={1.5} /> STOP FEEDER
          </button>

          <button
            onClick={() => setConfirmStop(true)}
            className="btn-danger w-full min-h-[48px] text-sm flex items-center justify-center gap-2"
          >
            <ShieldAlert size={18} strokeWidth={1.5} /> EMERGENCY HALT
          </button>
        </section>

        {/* Live Feeder Readout Panel */}
        <section className="border-2 border-black p-5 bg-white">
          <div className="flex items-center justify-between border-b-2 border-black pb-2 mb-3 font-mono text-xs font-bold uppercase tracking-widest">
            <span>LIVE FEEDER TELEMETRY</span>
            <RotateCw size={14} strokeWidth={1.5} className={state.isRunning ? 'animate-spin' : ''} />
          </div>
          <div className="grid grid-cols-2 gap-4 font-mono text-xs">
            <div>
              <span className="text-[10px] text-[#525252] uppercase block">ROTATION</span>
              <strong className="text-base font-black text-black">{state.motor.currentAngle.toFixed(0)}°</strong>
            </div>
            <div>
              <span className="text-[10px] text-[#525252] uppercase block">ACTIVE SLOT</span>
              <strong className="text-base font-black text-black">P{state.motor.currentSlot}</strong>
            </div>
            <div>
              <span className="text-[10px] text-[#525252] uppercase block">DROP SENSOR</span>
              <strong className="text-base font-black text-black">{state.sensors.tabletDetected}</strong>
            </div>
            <div>
              <span className="text-[10px] text-[#525252] uppercase block">POCKET HOPPER</span>
              <strong className="text-base font-black text-black">{state.sensors.slotOccupied}</strong>
            </div>
          </div>
        </section>

        {/* Events Feed */}
        <section className="border-2 border-black p-5 bg-white">
          <div className="flex items-center justify-between border-b-2 border-black pb-2 mb-3 font-mono text-xs font-bold uppercase tracking-widest">
            <span>RECENT AUDIT EVENTS</span>
            <Link2 size={14} strokeWidth={1.5} />
          </div>
          {state.events.length === 0 ? (
            <p className="font-body italic text-xs text-[#525252]">Waiting for host telemetry stream...</p>
          ) : (
            <div className="space-y-2 text-xs font-mono">
              {state.events.slice(0, 4).map((event) => (
                <div key={event.id} className="border-b border-[#E5E5E5] pb-1.5 last:border-b-0 flex items-start gap-2">
                  <span className="w-2 h-2 mt-1 bg-black shrink-0" />
                  <span className="flex-1 font-body text-black leading-tight">{event.description}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Footer */}
        <footer className="border-t-2 border-black pt-3 pb-6 text-center font-mono text-[10px] uppercase tracking-wider text-[#525252]">
          HOST STATE • {new Date(state.simTime).toLocaleTimeString()} • PRIMARY SYNC
        </footer>
      </div>

      {/* Emergency Stop Dialog */}
      {confirmStop && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white border-4 border-black p-6 w-full max-w-sm">
            <ShieldAlert size={28} strokeWidth={1.5} className="text-black mb-2" />
            <h2 className="font-serif font-black text-2xl uppercase tracking-tight text-black">
              EMERGENCY STOP?
            </h2>
            <p className="font-body text-xs text-[#525252] mt-2 leading-relaxed">
              This will immediately disengage the stepper drive and halt all active dispensing cycles.
            </p>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setConfirmStop(false)}
                className="btn-secondary flex-1"
              >
                CANCEL
              </button>
              <button
                onClick={() => {
                  send({ type: 'simulation:emergency-stop' });
                  setConfirmStop(false);
                }}
                className="btn-primary flex-1"
              >
                ENGAGE STOP
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}