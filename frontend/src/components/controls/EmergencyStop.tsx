import { useSimulation } from '../../hooks/useSimulation';
import { OctagonX, RefreshCcw } from 'lucide-react';

export function EmergencyStop() {
  const { emergencyStopActive, emergencyStop, resetSystem } = useSimulation();

  if (emergencyStopActive) {
    return (
      <div className="flex flex-col items-center gap-2">
        <div className="bg-red-600/20 border-2 border-red-500 rounded-lg px-4 py-2 text-center">
          <div className="flex items-center gap-2 text-red-400 font-mono font-bold text-sm">
            <OctagonX size={16} />
            EMERGENCY STOP ACTIVE
          </div>
          <div className="text-xs text-red-300 mt-1">All operations halted</div>
        </div>
        <button
          onClick={() => resetSystem()}
          className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-md text-sm font-medium transition-colors"
        >
          <RefreshCcw size={14} />
          RESET SYSTEM
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => emergencyStop()}
      className="flex items-center gap-2 px-4 py-2 bg-red-700 hover:bg-red-600 border-2 border-red-500 text-white rounded-md text-sm font-bold transition-colors shadow-lg shadow-red-900/50"
      title="Emergency Stop — halts all operations immediately"
    >
      <OctagonX size={16} />
      E-STOP
    </button>
  );
}

