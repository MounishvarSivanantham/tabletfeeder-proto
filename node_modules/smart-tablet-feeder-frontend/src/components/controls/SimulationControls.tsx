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
    <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-white border-2 border-black select-none shrink-0 shadow-none">
      <div className="flex flex-wrap items-center gap-3">
        {/* Mode Selector */}
        <div className="flex border-2 border-black bg-white">
          <button
            onClick={() => setMode('AUTO')}
            className={`px-3.5 py-2 text-xs font-mono font-bold uppercase tracking-wider transition-colors duration-100 ${
              mode === 'AUTO'
                ? 'bg-black text-white'
                : 'text-black hover:bg-black hover:text-white'
            }`}
          >
            AUTO SEQUENCE
          </button>
          <button
            onClick={() => setMode('MANUAL')}
            className={`px-3.5 py-2 text-xs font-mono font-bold uppercase tracking-wider transition-colors duration-100 border-l-2 border-black ${
              mode === 'MANUAL'
                ? 'bg-black text-white'
                : 'text-black hover:bg-black hover:text-white'
            }`}
          >
            MANUAL OVERRIDE
          </button>
        </div>

        <div className="h-6 w-[2px] bg-black hidden sm:block" />

        {/* Start / Pause Engine */}
        <button
          onClick={isRunning ? stopEngine : startEngine}
          className={`btn-base ${
            isRunning
              ? 'bg-black text-white hover:bg-white hover:text-black border-2 border-black'
              : 'bg-white text-black hover:bg-black hover:text-white border-2 border-black'
          }`}
          disabled={disabled}
        >
          {isRunning ? (
            <>
              <Pause size={14} strokeWidth={1.5} />
              <span>PAUSE ENGINE</span>
            </>
          ) : (
            <>
              <Play size={14} strokeWidth={1.5} />
              <span>START ENGINE</span>
            </>
          )}
        </button>

        {/* Rotary Stepper Controls */}
        <div className="flex border-2 border-black">
          <button
            onClick={rotateLeft}
            disabled={disabled || isDispensing}
            className="px-3.5 py-2 text-xs font-mono font-bold flex items-center gap-1.5 bg-white text-black hover:bg-black hover:text-white transition-colors duration-100 disabled:opacity-30"
            title="Step Counter-Clockwise 36°"
          >
            <ChevronLeft size={14} strokeWidth={1.5} />
            <span>CCW</span>
          </button>
          <button
            onClick={rotateRight}
            disabled={disabled || isDispensing}
            className="px-3.5 py-2 text-xs font-mono font-bold flex items-center gap-1.5 bg-white text-black border-l-2 border-black hover:bg-black hover:text-white transition-colors duration-100 disabled:opacity-30"
            title="Step Clockwise 36°"
          >
            <span>CW</span>
            <ChevronRight size={14} strokeWidth={1.5} />
          </button>
        </div>

        {/* Dispense Actuation */}
        <button
          onClick={handleDispense}
          disabled={!canDispense}
          className="btn-primary"
          title={canDispense ? 'Actuate dispense sequence' : 'Slot empty or operation in progress'}
        >
          <Zap size={14} strokeWidth={1.5} />
          <span>DISPENSE DOSE</span>
        </button>

        {/* Home Zero */}
        <button
          onClick={() => homeDisc()}
          disabled={disabled || isDispensing}
          className="btn-secondary"
          title="Return carousel to Hall-effect Zero Sensor"
        >
          <Home size={14} strokeWidth={1.5} />
          <span>ZERO</span>
        </button>

        {/* Reset */}
        <button
          onClick={() => resetSimulation()}
          disabled={isDispensing}
          className="btn-ghost"
          title="Reset simulation parameters"
        >
          <RotateCcw size={14} strokeWidth={1.5} />
          <span>RE-INIT</span>
        </button>
      </div>

      {/* Emergency Stop Right */}
      <div>
        <EmergencyStop />
      </div>
    </div>
  );
}
