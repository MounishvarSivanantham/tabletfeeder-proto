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
    <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-white border border-[#111111] hard-shadow-hover select-none shrink-0">
      <div className="flex flex-wrap items-center gap-3">
        {/* Mode Selector */}
        <div className="flex border border-[#111111] bg-[#F9F9F7]">
          <button
            onClick={() => setMode('AUTO')}
            className={`px-3 py-2 text-xs font-mono font-bold uppercase tracking-wider transition-colors ${
              mode === 'AUTO'
                ? 'bg-[#111111] text-[#F9F9F7]'
                : 'text-[#111111] hover:bg-[#E5E5E0]'
            }`}
          >
            AUTO SEQUENCE
          </button>
          <button
            onClick={() => setMode('MANUAL')}
            className={`px-3 py-2 text-xs font-mono font-bold uppercase tracking-wider transition-colors border-l border-[#111111] ${
              mode === 'MANUAL'
                ? 'bg-[#111111] text-[#F9F9F7]'
                : 'text-[#111111] hover:bg-[#E5E5E0]'
            }`}
          >
            MANUAL OVERRIDE
          </button>
        </div>

        <div className="h-6 w-[1px] bg-[#E5E5E0] hidden sm:block" />

        {/* Start / Pause Engine */}
        <button
          onClick={isRunning ? stopEngine : startEngine}
          className={`btn-base ${
            isRunning
              ? 'bg-[#111111] text-[#F9F9F7] hover:bg-white hover:text-[#111111]'
              : 'bg-white text-[#111111] hover:bg-[#111111] hover:text-[#F9F9F7]'
          }`}
          disabled={disabled}
        >
          {isRunning ? <><Pause size={14} /> PAUSE ENGINE</> : <><Play size={14} /> START ENGINE</>}
        </button>

        {/* Rotary Stepper Controls */}
        <div className="flex border border-[#111111]">
          <button
            onClick={rotateLeft}
            disabled={disabled || isDispensing}
            className="px-3 py-2 text-xs font-mono font-bold flex items-center gap-1 bg-white hover:bg-[#111111] hover:text-white transition-colors disabled:opacity-40"
            title="Step Counter-Clockwise 36°"
          >
            <ChevronLeft size={14} /> CCW
          </button>
          <button
            onClick={rotateRight}
            disabled={disabled || isDispensing}
            className="px-3 py-2 text-xs font-mono font-bold flex items-center gap-1 bg-white border-l border-[#111111] hover:bg-[#111111] hover:text-white transition-colors disabled:opacity-40"
            title="Step Clockwise 36°"
          >
            CW <ChevronRight size={14} />
          </button>
        </div>

        {/* Dispense Actuation */}
        <button
          onClick={handleDispense}
          disabled={!canDispense}
          className="btn-primary"
          title={canDispense ? 'Actuate dispense sequence' : 'Slot empty or operation in progress'}
        >
          <Zap size={14} /> DISPENSE DOSE
        </button>

        {/* Home Zero */}
        <button
          onClick={() => homeDisc()}
          disabled={disabled || isDispensing}
          className="btn-secondary"
          title="Return carousel to Hall-effect Zero Sensor"
        >
          <Home size={14} /> ZERO
        </button>

        {/* Reset */}
        <button
          onClick={() => resetSimulation()}
          disabled={isDispensing}
          className="btn-ghost"
          title="Reset simulation parameters"
        >
          <RotateCcw size={14} /> RE-INIT
        </button>
      </div>

      {/* Emergency Stop Right */}
      <div>
        <EmergencyStop />
      </div>
    </div>
  );
}

