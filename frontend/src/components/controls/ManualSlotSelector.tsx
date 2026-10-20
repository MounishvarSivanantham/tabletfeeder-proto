import { useSimulation } from '../../hooks/useSimulation';

export function ManualSlotSelector() {
  const { goToSlot, motor, slots, emergencyStopActive, isDispensing } = useSimulation();
  const disabled = emergencyStopActive || isDispensing;

  return (
    <div className="bg-white border-2 border-black p-4 select-none w-full min-w-0 shadow-none">
      <div className="flex items-center justify-between mb-3 border-b-2 border-black pb-2">
        <span className="font-mono text-xs font-bold uppercase tracking-widest text-black">
          MANUAL SLOT SELECTOR
        </span>
        <span className="text-[10px] font-mono text-[#525252] uppercase">
          POSITION: {motor.currentSlot} OF 10
        </span>
      </div>

      <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 w-full min-w-0">
        {slots.map((slot) => {
          const isCurrent = motor.currentSlot === slot.id;
          const isTarget = motor.targetSlot === slot.id && motor.state === 'MOVING';
          const isEmpty = slot.quantity === 0;

          return (
            <button
              key={slot.id}
              onClick={() => goToSlot(slot.id)}
              disabled={disabled}
              title={`Slot ${slot.id}: ${slot.medicineName ?? 'Empty'} (${slot.quantity} tablets)`}
              className={`relative h-12 min-w-0 w-full border text-xs font-mono font-bold transition-colors duration-100 flex flex-col items-center justify-center ${
                isCurrent
                  ? 'bg-black text-white border-black outline outline-2 outline-black outline-offset-1'
                  : isTarget
                  ? 'bg-white text-black border-2 border-black font-black'
                  : isEmpty
                  ? 'bg-white border-[#E5E5E5] text-[#525252] hover:border-black hover:text-black'
                  : 'bg-white border-black text-black hover:bg-black hover:text-white'
              } disabled:opacity-30 disabled:cursor-not-allowed`}
            >
              <span className="text-xs font-bold">{slot.id}</span>
              <span className={`text-[9px] ${isCurrent ? 'text-white/80' : 'text-[#525252]'}`}>
                {slot.quantity}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-3 pt-2 border-t border-[#E5E5E5] flex items-center justify-between text-[11px] font-mono text-[#525252]">
        <span>ACTUAL: SLOT {motor.currentSlot} ({motor.currentAngle.toFixed(0)}°)</span>
        <span>TARGET: SLOT {motor.targetSlot}</span>
      </div>
    </div>
  );
}
