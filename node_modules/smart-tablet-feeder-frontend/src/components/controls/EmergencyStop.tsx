import { useSimulation } from '../../hooks/useSimulation';
import { AlertOctagon, RotateCcw } from 'lucide-react';

export function EmergencyStop() {
  const { emergencyStopActive, emergencyStop, resetSystem } = useSimulation();

  if (emergencyStopActive) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <div className="bg-black border-2 border-black px-4 py-2.5 text-white">
          <div className="flex items-center gap-2 font-mono font-bold text-xs uppercase tracking-widest">
            <AlertOctagon size={16} strokeWidth={1.5} />
            <span>[ SYSTEM HALTED • E-STOP ENGAGED ]</span>
          </div>
        </div>
        <button
          onClick={() => resetSystem()}
          className="btn-primary"
          title="Reset emergency halt and re-initialize system"
        >
          <RotateCcw size={14} strokeWidth={1.5} />
          <span>RESET SYSTEM</span>
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => emergencyStop()}
      className="btn-danger w-full sm:w-auto"
      title="Emergency Stop — halts all mechanism operations immediately"
    >
      <AlertOctagon size={16} strokeWidth={1.5} />
      <span>EMERGENCY STOP</span>
    </button>
  );
}
