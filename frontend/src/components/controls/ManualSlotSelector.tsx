import { useSimulation } from '../../hooks/useSimulation';

export function ManualSlotSelector() {
  const { goToSlot, motor, slots, emergencyStopActive, isDispensing } = useSimulation();
  const disabled = emergencyStopActive || isDispensing;

  return (
    <div className="panel-card">
      <div className="label-mono mb-3">Go To Slot</div>
      <div className="grid grid-cols-5 gap-1.5">
        {slots.map((slot) => (
          <button
            key={slot.id}
            onClick={() => goToSlot(slot.id)}
            disabled={disabled}
            title={`Slot ${slot.id}: ${slot.medicineName ?? 'Empty'} (${slot.quantity} tablets)`}
            className={`relative h-10 rounded-md text-xs font-mono font-bold transition-colors border ${
              motor.currentSlot === slot.id
                ? 'bg-blue-600/30 border-blue-500 text-blue-300'
                : motor.targetSlot === slot.id && motor.state === 'MOVING'
                ? 'bg-yellow-600/20 border-yellow-500/50 text-yellow-400'
                : slot.quantity === 0
                ? 'bg-slate-800 border-slate-700 text-slate-600'
                : 'bg-panel-700 border-panel-600 text-slate-300 hover:border-blue-500/50 hover:text-blue-400'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {slot.id}
            <span className="absolute bottom-0.5 right-1 text-[9px] text-slate-500">{slot.quantity}</span>
          </button>
        ))}
      </div>
      <div className="mt-2 text-xs text-slate-600">Current: Slot {motor.currentSlot} · Target: Slot {motor.targetSlot}</div>
    </div>
  );
}

