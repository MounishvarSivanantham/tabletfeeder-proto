import { useMemo } from 'react';
import { Activity, CheckCircle, Package, TrendingUp, Zap } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useSimulation } from '../hooks/useSimulation';
import { useRTC } from '../hooks/useRTC';
import { useSimulationStore } from '../stores/simulationStore';
import { StatusCard } from '../components/cards/StatusCard';
import { SimulationControls } from '../components/controls/SimulationControls';

function DispenseStepsPanel() {
  const dispenseSteps = useSimulationStore((s) => s.dispenseSteps);
  const isDispensing = useSimulationStore((s) => s.isDispensing);

  return (
    <div className="panel-card h-full flex flex-col">
      <div className="flex items-center gap-2 mb-3">
        <Zap size={12} className={isDispensing ? 'text-cyan-400' : 'text-slate-500'} />
        <span className="label-mono">{isDispensing ? 'Dispensing...' : 'Dispense Steps'}</span>
      </div>
      <div className="flex-1 overflow-y-auto space-y-1">
        {dispenseSteps.length === 0 ? (
          <div className="text-xs text-slate-600 text-center py-6">No active sequence</div>
        ) : (
          dispenseSteps.map((step) => (
            <div key={step.step} className={`flex items-start gap-2 text-xs py-1 ${
              step.status === 'DONE' ? 'text-green-400' :
              step.status === 'IN_PROGRESS' ? 'text-cyan-400' :
              step.status === 'FAILED' ? 'text-red-400' : 'text-slate-600'
            }`}>
              <span className="font-mono w-5 shrink-0">{step.step}.</span>
              <span className="flex-1">{step.description}</span>
              <span className="shrink-0">
                {step.status === 'DONE' ? '✓' : step.status === 'IN_PROGRESS' ? '○' : step.status === 'FAILED' ? '✗' : ''}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function DashboardPage() {
  const {
    systemState, motor, sensors, slots, schedules,
    totalDispensed, totalFailed,
    events, simTime,
  } = useSimulation();
  const { formattedTime } = useRTC();

  const totalInventory = slots.reduce((sum, s) => sum + s.quantity, 0);
  const emptySlots = slots.filter((s) => s.quantity === 0).length;

  const nextSchedule = useMemo(() => {
    const nowMinutes = simTime.getHours() * 60 + simTime.getMinutes();
    const enabled = schedules
      .filter((s) => s.enabled)
      .map((s) => {
        const [h, m] = s.time.split(':').map(Number);
        const mins = h * 60 + m;
        const diff = mins >= nowMinutes ? mins - nowMinutes : 1440 - nowMinutes + mins;
        return { ...s, diff };
      })
      .sort((a, b) => a.diff - b.diff);
    return enabled[0];
  }, [schedules, simTime]);

  const inventoryData = slots.map((s) => ({
    name: `S${s.id}`,
    qty: s.quantity,
    empty: s.quantity === 0,
    low: s.lowStock,
  }));

  const recentByHour = useMemo(() => {
    const hours: Record<number, number> = {};
    events
      .filter((e) => e.type === 'DOSE_DISPENSED')
      .slice(0, 24)
      .forEach((e) => {
        const h = new Date(e.timestamp).getHours();
        hours[h] = (hours[h] ?? 0) + 1;
      });
    return Array.from({ length: 8 }, (_, i) => {
      const h = i * 3;
      return { hour: `${h}:00`, count: hours[h] ?? 0 };
    });
  }, [events]);

  const lastEvent = events[0];
  const successRate = totalDispensed + totalFailed > 0
    ? `${Math.round((totalDispensed / (totalDispensed + totalFailed)) * 100)}%`
    : 'N/A';

  return (
    <div className="h-full flex flex-col gap-4">
      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatusCard
          title="SYSTEM STATE"
          value={systemState.replace(/_/g, ' ')}
          subtitle="Current operating state"
          icon={<Activity size={20} />}
          color={
            systemState === 'READY' ? 'green' :
            systemState === 'EMERGENCY_STOP' || systemState === 'ERROR' ? 'red' :
            systemState === 'JAM' ? 'yellow' : 'blue'
          }
        />
        <StatusCard
          title="TOTAL INVENTORY"
          value={totalInventory}
          subtitle={`${emptySlots} slot(s) empty`}
          icon={<Package size={20} />}
          color={emptySlots > 3 ? 'yellow' : 'default'}
        />
        <StatusCard
          title="DOSES DISPENSED"
          value={totalDispensed}
          subtitle={`${totalFailed} failed`}
          icon={<CheckCircle size={20} />}
          color="green"
        />
        <StatusCard
          title="SUCCESS RATE"
          value={successRate}
          subtitle="All-time accuracy"
          icon={<TrendingUp size={20} />}
          color="cyan"
        />
      </div>

      {/* Middle row */}
      <div className="flex gap-4 flex-1 min-h-0">
        {/* Left info panels */}
        <div className="flex flex-col gap-3 w-52 shrink-0">
          <div className="panel-card">
            <div className="label-mono mb-2">RTC</div>
            <div className="text-2xl font-mono font-bold text-blue-400">{formattedTime}</div>
            {nextSchedule && (
              <div className="mt-2 text-xs text-slate-400">
                Next: <span className="font-mono text-yellow-400">{nextSchedule.time}</span> — {nextSchedule.medicineName}
              </div>
            )}
          </div>

          <div className="panel-card">
            <div className="label-mono mb-2">Motor</div>
            <div className="space-y-1">
              {[['State', motor.state, motor.state === 'MOVING' ? 'text-blue-400' : motor.state === 'ERROR' ? 'text-red-400' : 'text-green-400'],
                ['Slot', `${motor.currentSlot}→${motor.targetSlot}`, 'text-slate-200'],
                ['Angle', `${motor.currentAngle.toFixed(1)}°`, 'text-slate-200'],
                ['Dir', motor.direction, 'text-slate-200']
              ].map(([label, value, color]) => (
                <div key={label as string} className="flex justify-between text-xs">
                  <span className="text-slate-500">{label}</span>
                  <span className={`font-mono ${color}`}>{value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="panel-card">
            <div className="label-mono mb-2">Sensors</div>
            <div className="space-y-1">
              {[
                { label: 'Home', value: sensors.home },
                { label: 'Tablet', value: sensors.tabletDetected },
                { label: 'Slot', value: sensors.slotOccupied },
                { label: 'Jam', value: sensors.jammed },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between text-xs">
                  <span className="text-slate-500">{label}</span>
                  <span className={`font-mono ${
                    value === 'ACTIVE' || value === 'DETECTED' || value === 'CLEAR' || value === 'OCCUPIED' ? 'text-green-400' :
                    value === 'FAULT' || value === 'JAMMED' ? 'text-red-400' : 'text-slate-400'
                  }`}>{value}</span>
                </div>
              ))}
            </div>
          </div>

          {lastEvent && (
            <div className="panel-card">
              <div className="label-mono mb-1">Last Event</div>
              <p className="text-xs text-slate-300">{lastEvent.description}</p>
              <p className="text-xs text-slate-600 font-mono mt-1">{new Date(lastEvent.timestamp).toLocaleTimeString()}</p>
            </div>
          )}
        </div>

        {/* Charts */}
        <div className="flex-1 flex flex-col gap-3 min-w-0">
          <div className="panel-card flex-1">
            <div className="label-mono mb-3">Slot Inventory</div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={inventoryData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'monospace' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: 6, fontSize: 11, fontFamily: 'monospace' }} />
                <Bar dataKey="qty" radius={[2, 2, 0, 0]}>
                  {inventoryData.map((entry, i) => (
                    <Cell key={i} fill={entry.empty ? '#334155' : entry.low ? '#ea580c' : '#3b82f6'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="panel-card">
            <div className="label-mono mb-3">Hourly Activity</div>
            <ResponsiveContainer width="100%" height={120}>
              <BarChart data={recentByHour} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <XAxis dataKey="hour" tick={{ fill: '#94a3b8', fontSize: 10, fontFamily: 'monospace' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: 6, fontSize: 11 }} />
                <Bar dataKey="count" fill="#22c55e" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Dispense steps */}
        <div className="w-52 shrink-0">
          <DispenseStepsPanel />
        </div>
      </div>

      {/* Controls */}
      <SimulationControls />
    </div>
  );
}
