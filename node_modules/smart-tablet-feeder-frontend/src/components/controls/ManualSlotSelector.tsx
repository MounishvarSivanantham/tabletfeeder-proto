import { useSimulation } from '../../hooks/useSimulation';

export function ManualSlotSelector() {
  const { goToSlot, motor, slots, emergencyStopActive, isDispensing } = useSimulation();
  const disabled = emergencyStopActive || isDispensing;

  return (
    <div className="bg-white border border-[#111111] p-3.5 select-none w-full min-w-0">
      <div className="flex items-center justify-between mb-2.5 border-b border-[#111111] pb-1.5">
        <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#111111]">
          MANUAL SLOT SELECTOR
        </span>
        <span className="text-[10px] font-mono text-[#737373] uppercase">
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
              className={`relative h-11 min-w-0 w-full border text-xs font-mono font-bold transition-all flex flex-col items-center justify-center ${
                isCurrent
                  ? 'bg-[#111111] text-[#F9F9F7] border-[#111111] ring-2 ring-[#111111] ring-offset-1'
                  : isTarget
                  ? 'bg-[#E5E5E0] text-[#CC0000] border-[#111111] animate-pulse'
                  : isEmpty
                  ? 'bg-[#F9F9F7] border-[#E5E5E0] text-[#A3A3A3] hover:border-[#111111]'
                  : 'bg-white border-[#111111] text-[#111111] hover:bg-[#F5F5F5]'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              <span className="text-xs">{slot.id}</span>
              <span className={`text-[9px] ${isCurrent ? 'text-[#A3A3A3]' : 'text-[#737373]'}`}>
                {slot.quantity}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-2.5 pt-2 border-t border-[#E5E5E0] flex items-center justify-between text-[11px] font-mono text-[#525252]">
        <span>ACTUAL: SLOT {motor.currentSlot} ({motor.currentAngle.toFixed(0)}°)</span>
        <span>TARGET: SLOT {motor.targetSlot}</span>
      </div>
    </div>
  );
}

