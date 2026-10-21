import { useSimulationStore } from '../../stores/simulationStore';
import { useRTC } from '../../hooks/useRTC';
import { EmergencyStop } from '../controls/EmergencyStop';
import { Cpu, Radio, Package, Clock, X, Shield, Activity } from 'lucide-react';

function StatusRow({
  label,
  value,
  isAlert = false,
  alertColor = 'text-rose-700 bg-rose-50 border-rose-200',
}: {
  label: string;
  value: string | number;
  isAlert?: boolean;
  alertColor?: string;
}) {
  return (
    <div className="flex justify-between items-center py-2 border-b border-slate-100 last:border-b-0">
      <span className="text-[11px] font-mono tracking-wider uppercase text-slate-500 font-medium">{label}</span>
      <span
        className={`text-xs font-mono font-bold ${
          isAlert
            ? `border px-2 py-0.5 rounded ${alertColor}`
            : 'text-slate-900 font-semibold'
        }`}
      >
        {value}
      </span>
    </div>
  );
}

function SectionHeader({ icon: Icon, title }: { icon: any; title: string }) {
  return (
    <div className="flex items-center gap-2 mb-2 mt-4 first:mt-0 pb-1.5 border-b border-slate-200">
      <Icon size={14} className="text-sky-600" />
      <span className="text-xs font-display font-bold uppercase tracking-wider text-slate-800">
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
    <aside className="w-80 shrink-0 bg-white border-l border-slate-200 overflow-y-auto p-5 select-none flex flex-col justify-between shadow-lg z-30">
      <div>
        {/* Header with Close Action */}
        <div className="pb-3 mb-4 border-b border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-bold tracking-widest uppercase text-sky-700 flex items-center gap-1.5">
              <Activity size={12} className="animate-pulse text-sky-600" />
              TELEMETRY REGISTER
            </span>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold bg-sky-50 text-sky-700 border border-sky-200 px-2 py-0.5 rounded-full">
                LIVE
              </span>
              <button
                type="button"
                onClick={() => setShowTelemetryLedger(false)}
                className="w-6 h-6 rounded-md border border-slate-200 bg-white hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 flex items-center justify-center transition-colors text-slate-400 shadow-sm"
                title="Close Daily Ledger Panel"
              >
                <X size={13} />
              </button>
            </div>
          </div>
          <h2 className="text-xl font-display font-black tracking-tight text-slate-900 mt-1 uppercase">
            DAILY LEDGER
          </h2>
          <p className="text-[11px] font-mono text-slate-500 mt-0.5">
            Hardware register & continuous telemetry
          </p>
        </div>

        {/* RTC Clock Register */}
        <SectionHeader icon={Clock} title="Master Clock" />
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 mb-4">
          <StatusRow label="SIM TIME" value={formattedTime} />
          <StatusRow label="SYNC STATUS" value="LOCKED (RTC)" />
        </div>

        {/* Stepper Motor Dynamics */}
        <SectionHeader icon={Cpu} title="Rotary Actuator" />
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 mb-4">
          <StatusRow
            label="STATE"
            value={motor.state}
            isAlert={motor.state === 'STOPPED'}
            alertColor="text-amber-800 bg-amber-50 border-amber-200"
          />
          <StatusRow label="POSITION" value={`SLOT ${motor.currentSlot} → ${motor.targetSlot}`} />
          <StatusRow label="ANGLE" value={`${motor.currentAngle.toFixed(1)}°`} />
          <StatusRow label="DIRECTION" value={motor.direction} />
        </div>

        {/* Optical & Hall Sensors */}
        <SectionHeader icon={Radio} title="Sensor Matrix" />
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 mb-4">
          <StatusRow label="HOME SWITCH" value={sensors.home} />
          <StatusRow
            label="DROP DETECTOR"
            value={sensors.tabletDetected}
            isAlert={sensors.tabletDetected === 'DETECTED'}
            alertColor="text-emerald-800 bg-emerald-50 border-emerald-200"
          />
          <StatusRow label="SLOT SENSOR" value={sensors.slotOccupied} />
          <StatusRow
            label="JAM SENSOR"
            value={sensors.jammed}
            isAlert={sensors.jammed === 'JAMMED' || sensors.jammed === 'FAULT'}
            alertColor="text-rose-800 bg-rose-50 border-rose-200"
          />
        </div>

        {/* Inventory Summary */}
        <SectionHeader icon={Package} title="Pill Inventory" />
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 mb-4">
          <StatusRow label="TOTAL COUNT" value={`${totalTablets} TABLETS`} />
          <StatusRow
            label="EMPTY SLOTS"
            value={`${emptySlots} OF 10`}
            isAlert={emptySlots > 0}
            alertColor="text-amber-800 bg-amber-50 border-amber-200"
          />
          <StatusRow
            label="LOW RESERVES"
            value={`${lowStockSlots} SLOTS`}
            isAlert={lowStockSlots > 0}
            alertColor="text-rose-800 bg-rose-50 border-rose-200"
          />
        </div>

        {/* 10-Slot Carousel Matrix */}
        <SectionHeader icon={Shield} title="Carousel Slots" />
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
          <div className="grid grid-cols-5 gap-1.5">
            {slots.map((slot) => {
              const isCurrent = slot.id === motor.currentSlot;
              const isEmpty = slot.quantity === 0;
              const isLow = slot.lowStock;

              let badgeClass = 'bg-white text-slate-800 border-slate-200 shadow-sm';
              if (isEmpty) {
                badgeClass = 'bg-rose-50 text-rose-700 border-rose-200 font-bold';
              } else if (isLow) {
                badgeClass = 'bg-amber-50 text-amber-800 border-amber-200 font-bold';
              }

              return (
                <div
                  key={slot.id}
                  title={`Slot ${slot.id}: ${slot.quantity} tablets (${slot.medicineName || 'Unassigned'})`}
                  className={`h-9 border rounded-lg text-center text-xs font-mono font-bold flex flex-col items-center justify-center relative transition-all ${badgeClass} ${
                    isCurrent ? 'ring-2 ring-sky-500 bg-sky-50 text-sky-800 font-black' : ''
                  }`}
                >
                  <span>{slot.id}</span>
                  <span className="text-[9px] opacity-80 leading-none">{slot.quantity}</span>
                </div>
              );
            })}
          </div>

          <div className="mt-3 pt-2 border-t border-slate-200 flex items-center justify-between text-[10px] font-mono text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500 inline-block" /> Empty
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" /> Low
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-sky-500 inline-block" /> Stocked
            </span>
          </div>
        </div>
      </div>

      {/* Emergency Stop Action */}
      <div className="mt-5 pt-4 border-t border-slate-200">
        <EmergencyStop />
      </div>
    </aside>
  );
}
