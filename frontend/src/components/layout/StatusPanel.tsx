import { useSimulationStore } from '../../stores/simulationStore';
import { useRTC } from '../../hooks/useRTC';
import { Activity, Cpu, Radio, Package, Clock } from 'lucide-react';

function StatusRow({ label, value, color = 'text-slate-200' }: { label: string; value: string; color?: string }) {
  return (
    <div className="flex justify-between items-center py-1.5 border-b border-panel-700 last:border-0">
      <span className="label-mono">{label}</span>
      <span className={`value-display ${color}`}>{value}</span>
    </div>
  );
}

function SectionHeader({ icon: Icon, label }: { icon: any; label: string }) {
  return (
    <div className="flex items-center gap-2 mb-2 mt-3 first:mt-0">
      <Icon size={12} className="text-blue-400" />
      <span className="text-xs font-mono uppercase tracking-wider text-blue-400">{label}</span>
    </div>
  );
}

export function StatusPanel() {
  const motor = useSimulationStore((s) => s.motor);
  const sensors = useSimulationStore((s) => s.sensors);
  const slots = useSimulationStore((s) => s.slots);
  const { formattedTime } = useRTC();

  const totalTablets = slots.reduce((sum, s) => sum + s.quantity, 0);
  const emptySlots = slots.filter((s) => s.quantity === 0).length;
  const lowStockSlots = slots.filter((s) => s.lowStock).length;

  const sensorColor = (val: string) => {
    if (val === 'ACTIVE' || val === 'DETECTED' || val === 'OCCUPIED') return 'text-green-400';
    if (val === 'FAULT' || val === 'JAMMED') return 'text-red-400';
    return 'text-slate-400';
  };

  const motorColor = motor.state === 'MOVING' || motor.state === 'HOMING' ? 'text-blue-400' :
    motor.state === 'ERROR' ? 'text-red-400' : 'text-green-400';

  return (
    <aside className="w-52 shrink-0 bg-panel-800 border-l border-panel-600 overflow-y-auto p-3">
      <div className="text-xs font-mono uppercase tracking-wider text-slate-500 mb-3">System Status</div>

      {/* RTC */}
      <SectionHeader icon={Clock} label="RTC" />
      <div className="panel-card mb-2">
        <StatusRow label="TIME" value={formattedTime} />
      </div>

      {/* Motor */}
      <SectionHeader icon={Cpu} label="Motor" />
      <div className="panel-card mb-2">
        <StatusRow label="STATE" value={motor.state} color={motorColor} />
        <StatusRow label="SLOT" value={`${motor.currentSlot} → ${motor.targetSlot}`} />
        <StatusRow label="ANGLE" value={`${motor.currentAngle.toFixed(1)}°`} />
        <StatusRow label="DIR" value={motor.direction} />
      </div>

      {/* Sensors */}
      <SectionHeader icon={Radio} label="Sensors" />
      <div className="panel-card mb-2">
        <StatusRow label="HOME" value={sensors.home} color={sensorColor(sensors.home)} />
        <StatusRow label="TABLET" value={sensors.tabletDetected} color={sensorColor(sensors.tabletDetected)} />
        <StatusRow label="SLOT" value={sensors.slotOccupied} color={sensorColor(sensors.slotOccupied)} />
        <StatusRow label="JAM" value={sensors.jammed} color={sensorColor(sensors.jammed)} />
      </div>

      {/* Inventory */}
      <SectionHeader icon={Package} label="Inventory" />
      <div className="panel-card mb-2">
        <StatusRow label="TOTAL" value={`${totalTablets}`} />
        <StatusRow label="EMPTY SLOTS" value={`${emptySlots}`} color={emptySlots > 0 ? 'text-yellow-400' : 'text-slate-200'} />
        <StatusRow label="LOW STOCK" value={`${lowStockSlots}`} color={lowStockSlots > 0 ? 'text-orange-400' : 'text-slate-200'} />
      </div>

      {/* Activity indicator */}
      <SectionHeader icon={Activity} label="Activity" />
      <div className="panel-card">
        <div className="grid grid-cols-5 gap-0.5">
          {slots.map((slot) => (
            <div
              key={slot.id}
              title={`Slot ${slot.id}: ${slot.quantity} tablets`}
              className={`h-4 rounded-sm text-center text-xs font-mono flex items-center justify-center ${
                slot.quantity === 0 ? 'bg-slate-700 text-slate-600' :
                slot.lowStock ? 'bg-orange-600/60 text-orange-300' :
                'bg-green-600/60 text-green-200'
              }`}
            >
              {slot.id}
            </div>
          ))}
        </div>
        <div className="mt-2 text-xs text-slate-500 text-center">Slot inventory map</div>
      </div>
    </aside>
  );
}
