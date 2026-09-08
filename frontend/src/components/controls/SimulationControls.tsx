import { useSimulation } from '../../hooks/useSimulation';
import { EmergencyStop } from './EmergencyStop';
import { Play, Pause, Home, RotateCcw, Zap, ChevronLeft, ChevronRight } from 'lucide-react';

export function SimulationControls() {
  const {
    mode, isRunning, isDispensing, emergencyStopActive,
    motor, slots,
    setMode, startEngine, stopEngine, homeDisc, resetSimulation,
    rotateLeft, rotateRight,
  } = useSimulation();

  const disabled = emergencyStopActive;
  const currentSlotData = slots.find((s) => s.id === motor.currentSlot);
  const canDispense = currentSlotData && currentSlotData.quantity > 0 && !isDispensing && !disabled;

  const { dispense } = useSimulation();

  const handleDispense = () => {
    if (!currentSlotData?.medicineId) return;
    dispense(motor.currentSlot, currentSlotData.medicineId);
  };

  return (
    <div className="flex flex-wrap items-center gap-2 p-3 bg-panel-800 border-t border-panel-600">
      {/* Mode toggle */}
      <div className="flex rounded-md overflow-hidden border border-panel-600">
        <button
          onClick={() => setMode('AUTO')}
          className={`px-3 py-1.5 text-xs font-mono font-bold transition-colors ${
            mode === 'AUTO' ? 'bg-blue-600 text-white' : 'bg-panel-800 text-slate-400 hover:text-slate-200'
          }`}
        >
          AUTO
        </button>
        <button
          onClick={() => setMode('MANUAL')}
          className={`px-3 py-1.5 text-xs font-mono font-bold transition-colors ${
            mode === 'MANUAL' ? 'bg-blue-600 text-white' : 'bg-panel-800 text-slate-400 hover:text-slate-200'
          }`}
        >
          MANUAL
        </button>
      </div>

      <div className="h-6 w-px bg-panel-600" />

      {/* Playback */}
      <button
        onClick={isRunning ? stopEngine : startEngine}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
          isRunning ? 'bg-yellow-600/20 text-yellow-400 border border-yellow-600/30' :
          'bg-green-600/20 text-green-400 border border-green-600/30'
        }`}
        disabled={disabled}
      >
        {isRunning ? <><Pause size={12} /> PAUSE</> : <><Play size={12} /> START</>}
      </button>

      {/* Rotate */}
      <button onClick={rotateLeft} disabled={disabled || isDispensing} className="btn-secondary flex items-center gap-1.5">
        <ChevronLeft size={14} /> CCW
      </button>
      <button onClick={rotateRight} disabled={disabled || isDispensing} className="btn-secondary flex items-center gap-1.5">
        CW <ChevronRight size={14} />
      </button>

      {/* Dispense */}
      <button
        onClick={handleDispense}
        disabled={!canDispense}
        className="btn-primary flex items-center gap-1.5"
      >
        <Zap size={14} /> DISPENSE
      </button>

      {/* Home */}
      <button onClick={() => homeDisc()} disabled={disabled || isDispensing} className="btn-secondary flex items-center gap-1.5">
        <Home size={14} /> HOME
      </button>

      {/* Reset */}
      <button onClick={() => resetSimulation()} disabled={isDispensing} className="btn-secondary flex items-center gap-1.5">
        <RotateCcw size={14} /> RESET
      </button>

      <div className="ml-auto">
        <EmergencyStop />
      </div>
    </div>
  );
}

