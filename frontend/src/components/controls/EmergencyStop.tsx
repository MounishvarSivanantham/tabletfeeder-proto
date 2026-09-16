import { useSimulation } from '../../hooks/useSimulation';
import { AlertOctagon, RotateCcw } from 'lucide-react';

export function EmergencyStop() {
  const { emergencyStopActive, emergencyStop, resetSystem } = useSimulation();

  if (emergencyStopActive) {
    return (
      <div className="flex items-center gap-3">
        <div className="bg-[#CC0000] border border-[#111111] px-4 py-2 text-white">
          <div className="flex items-center gap-2 font-mono font-bold text-xs uppercase tracking-widest">
            <AlertOctagon size={16} className="animate-pulse" />
            <span>SYSTEM HALTED • E-STOP ENGAGED</span>
          </div>
        </div>
        <button
          onClick={() => resetSystem()}
          className="btn-primary"
          title="Reset emergency halt and re-initialize system"
        >
          <RotateCcw size={14} />
          <span>RESET SYSTEM</span>
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => emergencyStop()}
      className="btn-danger flex items-center gap-2 px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-widest"
      title="Emergency Stop — halts all mechanism operations immediately"
    >
      <AlertOctagon size={16} />
      <span>EMERGENCY STOP</span>
    </button>
  );
}

