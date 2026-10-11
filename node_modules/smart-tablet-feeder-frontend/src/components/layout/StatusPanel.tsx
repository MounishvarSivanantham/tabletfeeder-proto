import { useSimulationStore } from '../../stores/simulationStore';
import { useRTC } from '../../hooks/useRTC';
import { EmergencyStop } from '../controls/EmergencyStop';
import { Cpu, Radio, Package, Clock, X, Shield } from 'lucide-react';

function StatusRow({
  label,
  value,
  isAlert = false,
}: {
  label: string;
  value: string | number;
  isAlert?: boolean;
}) {
  return (
    <div className="flex justify-between items-center py-1.5 border-b border-[#E5E5E0] last:border-b-0">
      <span className="text-[11px] font-mono tracking-wider uppercase text-[#737373]">{label}</span>
      <span
        className={`text-xs font-mono font-bold ${
          isAlert ? 'text-[#CC0000]' : 'text-[#111111]'
        }`}
      >
        {value}
      </span>
    </div>
  );
}

function SectionHeader({ icon: Icon, title }: { icon: any; title: string }) {
  return (
    <div className="flex items-center gap-2 mb-2 mt-4 first:mt-0 pb-1 border-b border-[#111111]">
      <Icon size={13} className="text-[#111111]" />
      <span className="text-xs font-serif font-bold uppercase tracking-widest text-[#111111]">
        {title}
      </span>
    </div>
  );
}

export function StatusPanel() {
  const motor = useSimulationStore((s) => s.motor);
  const sensors = useSimulationStore((s) => s.sensors);
  const slots = useSimulationStore((s) => s.slots);
  const setShowTelemetryLedger = useSimulationStore((s) => s.setShowTelemetryLedger);
  const { formattedTime } = useRTC();

  const totalTablets = slots.reduce((sum, s) => sum + s.quantity, 0);
  const emptySlots = slots.filter((s) => s.quantity === 0).length;
  const lowStockSlots = slots.filter((s) => s.lowStock).length;

  return (
    <aside className="w-80 shrink-0 bg-[#F9F9F7] border-l border-[#111111] overflow-y-auto p-4 select-none flex flex-col justify-between shadow-[-4px_0px_0px_0px_rgba(17,17,17,0.06)] z-30">
      <div>
        {/* Header with Close Action */}
        <div className="pb-3 mb-3 border-b-2 border-[#111111]">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-bold tracking-widest uppercase text-[#737373]">
              BROADSHEET TELEMETRY
            </span>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold text-[#CC0000]">LIVE FEED</span>
              <button
                type="button"
                onClick={() => setShowTelemetryLedger(false)}
                className="w-5 h-5 border border-[#111111] bg-white hover:bg-[#111111] hover:text-white flex items-center justify-center transition-colors"
                title="Close Daily Ledger Panel"
              >
                <X size={12} />
              </button>
            </div>
          </div>
          <h2 className="text-xl font-serif font-black tracking-tight text-[#111111] mt-0.5">
            DAILY LEDGER
          </h2>
          <p className="text-[10px] font-serif italic text-[#525252]">
            Hardware register & continuous telemetry
          </p>
        </div>

      {/* RTC Clock Register */}
      <SectionHeader icon={Clock} title="Master Clock" />
      <div className="bg-white border border-[#111111] p-3 mb-3">
        <StatusRow label="SIM TIME" value={formattedTime} />
        <StatusRow label="SYNC STATUS" value="LOCKED (RTC)" />
      </div>

      {/* Stepper Motor Dynamics */}
      <SectionHeader icon={Cpu} title="Rotary Actuator" />
      <div className="bg-white border border-[#111111] p-3 mb-3">
        <StatusRow
          label="STATE"
          value={motor.state}
          isAlert={motor.state === 'ERROR'}
        />
        <StatusRow label="POSITION" value={`SLOT ${motor.currentSlot} → ${motor.targetSlot}`} />
        <StatusRow label="ANGLE" value={`${motor.currentAngle.toFixed(1)}°`} />
        <StatusRow label="DIRECTION" value={motor.direction} />
      </div>

      {/* Optical & Hall Sensors */}
      <SectionHeader icon={Radio} title="Sensor Matrix" />
      <div className="bg-white border border-[#111111] p-3 mb-3">
        <StatusRow label="HOME SWITCH" value={sensors.home} />
        <StatusRow
          label="DROP DETECTOR"
          value={sensors.tabletDetected}
          isAlert={sensors.tabletDetected === 'DETECTED'}
        />
        <StatusRow label="SLOT SENSOR" value={sensors.slotOccupied} />
        <StatusRow
          label="JAM SENSOR"
          value={sensors.jammed}
          isAlert={sensors.jammed === 'JAMMED' || sensors.jammed === 'FAULT'}
        />
      </div>

      {/* Inventory Summary */}
      <SectionHeader icon={Package} title="Pill Inventory" />
      <div className="bg-white border border-[#111111] p-3 mb-3">
        <StatusRow label="TOTAL COUNT" value={`${totalTablets} TABLETS`} />
        <StatusRow
          label="EMPTY SLOTS"
          value={`${emptySlots} OF 10`}
          isAlert={emptySlots > 0}
        />
        <StatusRow
          label="LOW RESERVES"
          value={`${lowStockSlots} SLOTS`}
          isAlert={lowStockSlots > 0}
        />
      </div>

      {/* 10-Slot Carousel Matrix */}
      <SectionHeader icon={Shield} title="Carousel Slots" />
      <div className="bg-white border border-[#111111] p-3">
        <div className="grid grid-cols-5 gap-1">
          {slots.map((slot) => {
            const isCurrent = slot.id === motor.currentSlot;
            const isEmpty = slot.quantity === 0;
            const isLow = slot.lowStock;

            let badgeClass = 'bg-[#F9F9F7] text-[#111111] border-[#111111]';
            if (isEmpty) {
              badgeClass = 'bg-[#CC0000] text-white border-[#CC0000]';
            } else if (isLow) {
              badgeClass = 'bg-[#E5E5E0] text-[#CC0000] border-[#111111] font-black';
            }

            return (
              <div
                key={slot.id}
                title={`Slot ${slot.id}: ${slot.quantity} tablets (${slot.medicineName || 'Unassigned'})`}
                className={`h-8 border text-center text-xs font-mono font-bold flex flex-col items-center justify-center relative transition-colors ${badgeClass} ${
                  isCurrent ? 'ring-2 ring-[#111111] ring-offset-1' : ''
                }`}
              >
                <span>{slot.id}</span>
                <span className="text-[9px] opacity-75 leading-none">{slot.quantity}</span>
              </div>
            );
          })}
        </div>

        <div className="mt-2.5 pt-2 border-t border-[#E5E5E0] flex items-center justify-between text-[10px] font-mono text-[#737373]">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 bg-[#CC0000] inline-block" /> Empty
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 bg-[#E5E5E0] border border-[#111111] inline-block" /> Low
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 bg-[#F9F9F7] border border-[#111111] inline-block" /> Stocked
          </span>
        </div>
      </div>
    </div>

      {/* Emergency Stop Action */}
      <div className="mt-4 pt-3 border-t border-[#111111]">
        <EmergencyStop />
      </div>
    </aside>
  );
}
