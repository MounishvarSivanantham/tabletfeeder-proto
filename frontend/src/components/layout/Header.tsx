import { useSimulationStore } from '../../stores/simulationStore';
import { useRTC } from '../../hooks/useRTC';
import { Clock, Wifi, WifiOff } from 'lucide-react';

const STATE_COLORS: Record<string, string> = {
  READY: 'text-green-400 bg-green-400/10 border-green-400/30',
  ROTATING: 'text-blue-400 bg-blue-400/10 border-blue-400/30',
  DISPENSING: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/30',
  POSITIONING: 'text-blue-400 bg-blue-400/10 border-blue-400/30',
  VERIFYING: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30',
  RETURNING_HOME: 'text-slate-400 bg-slate-400/10 border-slate-400/30',
  WAITING: 'text-slate-400 bg-slate-400/10 border-slate-400/30',
  LOW_STOCK: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30',
  ERROR: 'text-red-400 bg-red-400/10 border-red-400/30',
  JAM: 'text-orange-400 bg-orange-400/10 border-orange-400/30',
  EMERGENCY_STOP: 'text-red-500 bg-red-500/20 border-red-500/50',
  INITIALIZING: 'text-slate-400 bg-slate-400/10 border-slate-400/30',
  MAINTENANCE: 'text-purple-400 bg-purple-400/10 border-purple-400/30',
};

export function Header() {
  const systemState = useSimulationStore((s) => s.systemState);
  const isRunning = useSimulationStore((s) => s.isRunning);
  const { formattedTime, formattedDate, simulationSpeed } = useRTC();

  const stateColor = STATE_COLORS[systemState] ?? 'text-slate-400 bg-slate-400/10 border-slate-400/30';

  return (
    <header className="h-14 flex items-center justify-between px-4 bg-panel-800 border-b border-panel-600 shrink-0">
      {/* Title */}
      <div className="flex items-center gap-3">
        <div>
          <h1 className="text-sm font-bold text-slate-100 font-mono tracking-wide">
            SMART TABLET FEEDER
          </h1>
          <p className="text-xs text-slate-500">Virtual Prototype & Control Simulation</p>
        </div>
      </div>

      {/* Center: Clock & RTC Controls */}
      <div className="flex items-center gap-3 text-slate-300">
        <Clock size={14} className="text-blue-400" />
        <div className="text-center">
          <div className="text-sm font-mono font-bold text-slate-100">{formattedTime}</div>
          <div className="text-[10px] text-slate-500 font-mono">{formattedDate}</div>
        </div>

        {/* Speed Multiplier Pill Selector */}
        <div className="flex items-center rounded bg-panel-900 border border-panel-700 p-0.5 text-xs font-mono">
          {[1, 10, 60, 600].map((speed) => (
            <button
              key={speed}
              onClick={() => useSimulationStore.getState().updateSettings({ simulationSpeed: speed })}
              className={`px-2 py-0.5 rounded transition-all ${
                simulationSpeed === speed
                  ? 'bg-blue-600 text-white font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {speed}×
            </button>
          ))}
        </div>
      </div>

      {/* Right: Status */}
      <div className="flex items-center gap-3">
        <div className={`status-indicator border ${stateColor}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
          SYSTEM: {systemState.replace('_', ' ')}
        </div>
        <div className="flex items-center gap-1.5 text-xs">
          {isRunning ? (
            <><Wifi size={12} className="text-green-400" /><span className="text-green-400 font-mono">SIM LIVE</span></>
          ) : (
            <><WifiOff size={12} className="text-slate-500" /><span className="text-slate-500 font-mono">PAUSED</span></>
          )}
        </div>
      </div>
    </header>
  );
}
