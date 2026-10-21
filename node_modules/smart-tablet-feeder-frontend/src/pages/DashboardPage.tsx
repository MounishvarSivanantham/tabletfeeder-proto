import { useMemo } from 'react';
import { Activity, BarChart3, Package, Pill, PlayCircle, SlidersHorizontal, TrendingUp, Zap, Radio, CheckCircle2 } from 'lucide-react';
import { NavLink } from 'react-router-dom';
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
    <div className="bg-white rounded-2xl p-5 h-full flex flex-col select-none border border-slate-200 shadow-sm text-slate-900">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
        <div className="flex items-center gap-2">
          <Zap size={15} className="text-sky-600 animate-pulse" />
          <span className="font-display font-black text-xs uppercase tracking-wider text-slate-900">
            {isDispensing ? 'DISPENSING IN PROGRESS...' : 'ACTUATION SEQUENCE'}
          </span>
        </div>
        <span className="text-[10px] font-mono text-sky-800 uppercase font-bold bg-sky-50 border border-sky-200 px-2.5 py-0.5 rounded-full">
          {dispenseSteps.length} PHASES
        </span>
      </div>

      <div className="flex-1 overflow-y-auto space-y-1.5 text-xs font-mono">
        {dispenseSteps.length === 0 ? (
          <div className="text-center py-10 text-slate-400 font-sans italic">
            Carousel in resting state. Actuate dispense or auto-schedule to initiate sequence.
          </div>
        ) : (
          dispenseSteps.map((step) => (
            <div
              key={step.step}
              className={`flex items-start gap-2.5 py-2 px-3 rounded-lg border transition-all ${
                step.status === 'DONE'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800 font-medium'
                  : step.status === 'IN_PROGRESS'
                  ? 'bg-sky-50 border-sky-400 text-sky-900 font-bold shadow-sm'
                  : step.status === 'FAILED'
                  ? 'bg-rose-50 border-rose-300 text-rose-800 font-bold'
                  : 'bg-slate-50 border-slate-200 text-slate-500'
              }`}
            >
              <span className="w-5 shrink-0 font-bold">{step.step}.</span>
              <span className="flex-1 uppercase tracking-tight">{step.description}</span>
              <span className="shrink-0 font-mono font-bold">
                {step.status === 'DONE' ? '✓' : step.status === 'IN_PROGRESS' ? '●' : step.status === 'FAILED' ? '✗' : '○'}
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
    systemState, slots, schedules,
    totalDispensed, totalFailed,
    events, simTime, isRunning,
  } = useSimulation();
  const { formattedTime, formattedDate } = useRTC();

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
    : '100%';

  const executionSteps = [
    { number: '01', title: 'Prepare Stock', detail: 'Select medicinal profile and inspect 10 carousel pockets.', path: '/medicines', icon: Pill },
    { number: '02', title: 'Configure Dosing', detail: 'Program timed regimen schedule or manual parameters.', path: '/schedule', icon: SlidersHorizontal },
    { number: '03', title: 'Execute Feeder', detail: 'Run digital twin simulation with real-time actuation.', path: '/simulator', icon: PlayCircle },
    { number: '04', title: 'Sensor Audit', detail: 'Verify IR beam transit, drop counter, and zero index.', path: '/sensors', icon: Activity },
    { number: '05', title: 'Audit Ledger', detail: 'Analyze performance yield, log events, and specs.', path: '/analytics', icon: BarChart3 },
  ];

  const activeFlowStep = isRunning ? 3 : totalDispensed > 0 || totalFailed > 0 ? 4 : 1;

  return (
    <div className="space-y-8 pb-12 select-none text-slate-900">
      {/* 1. Clinical Header Statement */}
      <section className="border-b border-slate-200 pb-6 pt-2">
        <div className="flex flex-wrap items-baseline justify-between gap-4 mb-2">
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-sky-700 flex items-center gap-1.5">
            <Radio size={12} className="text-sky-600 animate-pulse" />
            CLINICAL DIGITAL TWIN REGISTER • 10-SLOT RADIAL CAROUSEL
          </span>
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-slate-500">
            TIMESTAMP: {formattedDate} // {formattedTime}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <h1 className="font-display font-black text-5xl sm:text-6xl lg:text-7xl tracking-tight leading-none uppercase text-slate-900">
            PRECISION
          </h1>
          <span className="w-4 h-4 sm:w-6 sm:h-6 rounded-md bg-sky-600 shadow-sm inline-block shrink-0 mb-3" />
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mt-3">
          <p className="font-sans text-base sm:text-lg text-slate-600 max-w-2xl leading-snug">
            Single-tablet mechanical isolation through 120mm radial carousel rotary kinematics. Zero drop variance guaranteed.
          </p>
          <div className="flex items-center gap-3 text-xs font-mono shrink-0">
            <span className="border border-slate-200 rounded-lg px-3 py-1 font-bold bg-white text-slate-700 shadow-sm">120MM WHEEL</span>
            <span className="border border-slate-200 rounded-lg px-3 py-1 font-bold bg-white text-slate-700 shadow-sm">STEPPER</span>
            <span className="border border-sky-200 rounded-lg px-3 py-1 font-bold bg-sky-50 text-sky-800 shadow-sm">36° INDEX</span>
          </div>
        </div>
      </section>

      {/* 2. Core Telemetry Section with Clinical Card */}
      <section className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-6">
            <span className="font-mono text-xs font-bold tracking-widest uppercase text-sky-800">
              CORE SYSTEM TELEMETRY
            </span>
            <span className="font-mono text-xs font-bold text-sky-800 bg-sky-50 border border-sky-200 px-3 py-0.5 rounded-full shadow-sm">
              STATE: {systemState}
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="border-l-2 border-sky-600 pl-4">
              <span className="font-mono text-[11px] uppercase tracking-widest text-slate-500 block mb-1">
                CYCLE STATUS
              </span>
              <div className="font-display text-2xl sm:text-3xl font-black tracking-tight leading-none text-slate-900">
                {systemState.replace(/_/g, ' ')}
              </div>
            </div>

            <div className="border-l-2 border-teal-600 pl-4">
              <span className="font-mono text-[11px] uppercase tracking-widest text-slate-500 block mb-1">
                DISPENSED DOSE
              </span>
              <div className="font-display text-2xl sm:text-3xl font-black tracking-tight leading-none text-teal-700">
                {totalDispensed}
              </div>
            </div>

            <div className="border-l-2 border-indigo-600 pl-4">
              <span className="font-mono text-[11px] uppercase tracking-widest text-slate-500 block mb-1">
                STOCK RESERVE
              </span>
              <div className="font-display text-2xl sm:text-3xl font-black tracking-tight leading-none text-indigo-700">
                {totalInventory}
              </div>
            </div>

            <div className="border-l-2 border-emerald-600 pl-4">
              <span className="font-mono text-[11px] uppercase tracking-widest text-slate-500 block mb-1">
                SUCCESS ACCURACY
              </span>
              <div className="font-display text-2xl sm:text-3xl font-black tracking-tight leading-none text-emerald-700">
                {successRate}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Operator Execution Flow */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4 mb-5">
          <div>
            <div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-widest text-sky-700">
              OPERATOR PROTOCOL
            </div>
            <h2 className="font-display font-black text-2xl text-slate-900 uppercase tracking-tight mt-1">
              Actuation Sequence Flow
            </h2>
            <p className="text-sm font-sans text-slate-500 mt-1">
              Follow sequentially to initialize medicine inventory, program schedules, and monitor the feeder.
            </p>
          </div>
          <div className="border border-slate-200 rounded-xl bg-slate-50 px-4 py-2 text-right font-mono text-xs uppercase tracking-wider">
            <span className="block text-slate-500 text-[10px]">CURRENT STAGE</span>
            <strong className="text-sky-800 font-black text-sm">
              {isRunning ? '03 / RUNNING' : activeFlowStep === 4 ? '05 / REVIEW' : '01 / PREPARE'}
            </strong>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3.5">
          {executionSteps.map(({ number, title, detail, path, icon: Icon }, index) => {
            const isCurrent = index + 1 === activeFlowStep;
            return (
              <NavLink
                key={path}
                to={path}
                className={`group flex min-h-[140px] flex-col justify-between rounded-xl border p-4 transition-all duration-150 ${
                  isCurrent
                    ? 'border-sky-500 bg-sky-50 text-slate-900 shadow-sm ring-2 ring-sky-200'
                    : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:border-sky-400 hover:bg-sky-50/30'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`font-mono text-xs font-bold ${isCurrent ? 'text-sky-700' : 'text-slate-400 group-hover:text-sky-600'}`}>
                    {number}.
                  </span>
                  <Icon size={18} className={isCurrent ? 'text-sky-700' : 'text-slate-500 group-hover:text-sky-600'} />
                </div>
                <div>
                  <strong className="block text-sm font-bold uppercase tracking-wide font-display text-slate-900">
                    {title}
                  </strong>
                  <span className="mt-1 block text-xs leading-snug font-sans text-slate-500">
                    {detail}
                  </span>
                </div>
                <span className="flex items-center gap-1 text-[10px] font-mono font-bold uppercase tracking-widest text-sky-700 group-hover:translate-x-1 transition-transform">
                  ACCESS →
                </span>
              </NavLink>
            );
          })}
        </div>
      </section>

      {/* 4. Four Status Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatusCard
          title="MECHANISM STATE"
          value={systemState.replace(/_/g, ' ')}
          subtitle="Real-time control state"
          icon={<Activity size={18} />}
          color={systemState.includes('ERROR') || systemState.includes('JAM') ? 'red' : 'default'}
        />
        <StatusCard
          title="TOTAL INVENTORY"
          value={totalInventory}
          subtitle={`${emptySlots} empty • ${10 - emptySlots} active`}
          icon={<Package size={18} />}
          color={emptySlots > 3 ? 'red' : 'default'}
        />
        <StatusCard
          title="VERIFIED DOSES"
          value={totalDispensed}
          subtitle={`${totalFailed} drop fault detections`}
          icon={<TrendingUp size={18} />}
          color="default"
        />
        <StatusCard
          title="ACCURACY RATING"
          value={successRate}
          subtitle="Zero multi-feed tolerance"
          icon={<BarChart3 size={18} />}
          color="default"
        />
      </section>

      {/* 5. Technical Charts & Sequence Ledger */}
      <section className="flex flex-col lg:flex-row gap-6">
        {/* Left 2/3: Data Visualization */}
        <div className="flex-1 flex flex-col gap-6 min-w-0">
          {/* Inventory Distribution Chart */}
          <div className="bg-white rounded-2xl p-5 flex flex-col select-none overflow-hidden border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-4">
              <span className="font-display font-black text-xs uppercase tracking-wider text-slate-900">
                FIG. 1.1: COMPARTMENT STOCK LEDGER
              </span>
              <span className="font-mono text-[10px] text-sky-800 font-bold bg-sky-50 border border-sky-200 px-2.5 py-0.5 rounded-full">
                10 RADIAL POCKETS
              </span>
            </div>

            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={inventoryData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                  <XAxis
                    dataKey="name"
                    tick={{ fill: '#64748B', fontSize: 11, fontWeight: 700, fontFamily: 'JetBrains Mono' }}
                    axisLine={{ stroke: '#E2E8F0', strokeWidth: 1 }}
                    tickLine={{ stroke: '#E2E8F0', strokeWidth: 1 }}
                  />
                  <YAxis
                    tick={{ fill: '#64748B', fontSize: 11, fontWeight: 700, fontFamily: 'JetBrains Mono' }}
                    axisLine={{ stroke: '#E2E8F0', strokeWidth: 1 }}
                    tickLine={{ stroke: '#E2E8F0', strokeWidth: 1 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      color: '#0F172A',
                      border: '1px solid #E2E8F0',
                      borderRadius: '8px',
                      fontSize: 12,
                      fontWeight: 'bold',
                      fontFamily: 'JetBrains Mono',
                      boxShadow: '0 4px 14px rgba(0, 0, 0, 0.08)',
                    }}
                  />
                  <Bar dataKey="qty" stroke="#0284C7" strokeWidth={1} radius={[4, 4, 0, 0]}>
                    {inventoryData.map((entry, i) => (
                      <Cell
                        key={i}
                        fill={entry.empty ? '#F43F5E' : entry.low ? '#F59E0B' : '#0284C7'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Hourly Distribution Chart */}
          <div className="bg-white rounded-2xl p-5 flex flex-col select-none overflow-hidden border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-4">
              <span className="font-display font-black text-xs uppercase tracking-wider text-slate-900">
                FIG. 1.2: HOURLY DISPENSING VOLUME
              </span>
              <span className="font-mono text-[10px] text-teal-800 font-bold bg-teal-50 border border-teal-200 px-2.5 py-0.5 rounded-full">
                24-HOUR CADENCE
              </span>
            </div>

            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={recentByHour} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                  <XAxis
                    dataKey="hour"
                    tick={{ fill: '#64748B', fontSize: 11, fontWeight: 700, fontFamily: 'JetBrains Mono' }}
                    axisLine={{ stroke: '#E2E8F0', strokeWidth: 1 }}
                    tickLine={{ stroke: '#E2E8F0', strokeWidth: 1 }}
                  />
                  <YAxis
                    tick={{ fill: '#64748B', fontSize: 11, fontWeight: 700, fontFamily: 'JetBrains Mono' }}
                    axisLine={{ stroke: '#E2E8F0', strokeWidth: 1 }}
                    tickLine={{ stroke: '#E2E8F0', strokeWidth: 1 }}
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      color: '#0F172A',
                      border: '1px solid #E2E8F0',
                      borderRadius: '8px',
                      fontSize: 12,
                      fontWeight: 'bold',
                      fontFamily: 'JetBrains Mono',
                      boxShadow: '0 4px 14px rgba(0, 0, 0, 0.08)',
                    }}
                  />
                  <Bar dataKey="count" fill="#10B981" stroke="#059669" strokeWidth={1} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right 1/3: Dispense Sequence Ledger & Latest Notice */}
        <div className="w-full lg:w-88 shrink-0 flex flex-col gap-6">
          <DispenseStepsPanel />

          {/* Latest Event Notice */}
          {lastEvent && (
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-sky-800 flex items-center gap-1.5">
                  <CheckCircle2 size={13} className="text-sky-600" /> LATEST EVENT LOG
                </span>
                <span className="font-mono text-[10px] text-slate-500 font-bold">
                  {new Date(lastEvent.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <p className="font-sans text-sm text-slate-700 leading-relaxed">
                {lastEvent.description}
              </p>
            </div>
          )}

          {/* Next Scheduled Dose */}
          {nextSchedule && (
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-teal-800 flex items-center gap-1.5">
                  <Activity size={13} className="text-teal-600" /> NEXT SCHEDULED DOSE
                </span>
                <span className="font-mono text-[10px] text-teal-800 font-bold bg-teal-50 border border-teal-200 px-2 py-0.5 rounded-full">
                  {nextSchedule.time}
                </span>
              </div>
              <p className="font-sans text-sm text-slate-700">
                Chamber {nextSchedule.slotId} • <span className="font-bold text-slate-900">{nextSchedule.medicineName}</span> ({nextSchedule.quantity} tablet)
              </p>
            </div>
          )}
        </div>
      </section>

      {/* 6. Control Station Toolbar */}
      <div className="pt-4 border-t border-slate-200">
        <SimulationControls />
      </div>
    </div>
  );
}
