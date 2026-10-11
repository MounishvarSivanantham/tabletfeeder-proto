import { useMemo } from 'react';
import { Activity, BarChart3, CheckCircle, ChevronRight, ClipboardCheck, Package, Pill, PlayCircle, SlidersHorizontal, TrendingUp, Zap, Newspaper } from 'lucide-react';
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
    <div className="bg-white border border-[#111111] p-4 h-full flex flex-col hard-shadow-hover select-none">
      <div className="flex items-center justify-between border-b border-[#111111] pb-2 mb-3">
        <div className="flex items-center gap-2">
          <Zap size={14} className={isDispensing ? 'text-[#CC0000] animate-pulse' : 'text-[#111111]'} />
          <span className="font-serif font-bold text-xs uppercase tracking-widest text-[#111111]">
            {isDispensing ? 'DISPENSING IN PROGRESS...' : 'ACTUATION SEQUENCE'}
          </span>
        </div>
        <span className="text-[10px] font-mono text-[#737373] uppercase">
          {dispenseSteps.length} PHASES
        </span>
      </div>

      <div className="flex-1 overflow-y-auto space-y-1 text-xs font-mono">
        {dispenseSteps.length === 0 ? (
          <div className="text-center py-8 text-[#737373] font-serif italic">
            Carousel in resting state. Trigger dispense or auto-schedule to initiate sequence.
          </div>
        ) : (
          dispenseSteps.map((step) => (
            <div
              key={step.step}
              className={`flex items-start gap-2.5 py-1.5 px-2 border-b border-[#E5E5E0] last:border-b-0 ${
                step.status === 'DONE'
                  ? 'bg-[#F9F9F7] text-[#111111]'
                  : step.status === 'IN_PROGRESS'
                  ? 'bg-[#111111] text-[#F9F9F7] font-bold'
                  : step.status === 'FAILED'
                  ? 'bg-[#CC0000] text-white font-bold'
                  : 'text-[#A3A3A3]'
              }`}
            >
              <span className="w-4 shrink-0 font-bold">{step.step}.</span>
              <span className="flex-1 uppercase tracking-tight">{step.description}</span>
              <span className="shrink-0 font-bold">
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
    { number: '01', title: 'Prepare', detail: 'Choose medicine and check the stock slots.', path: '/medicines', icon: Pill },
    { number: '02', title: 'Configure', detail: 'Set a schedule or use manual simulation mode.', path: '/schedule', icon: SlidersHorizontal },
    { number: '03', title: 'Run', detail: 'Open the simulator and start the feeder.', path: '/simulator', icon: PlayCircle },
    { number: '04', title: 'Monitor', detail: 'Watch sensors, counts, and rejection events.', path: '/sensors', icon: Activity },
    { number: '05', title: 'Review', detail: 'Inspect the final result and performance.', path: '/analytics', icon: BarChart3 },
  ];

  const activeFlowStep = isRunning ? 3 : totalDispensed > 0 || totalFailed > 0 ? 4 : 1;

  return (
    <div className="space-y-4 pb-8 select-none">
      <div className="bg-white border border-[#111111] p-5 hard-shadow-hover">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#111111] pb-3 mb-4">
          <div>
            <div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-widest text-[#CC0000]">
              <ClipboardCheck size={14} /> START HERE
            </div>
            <h2 className="font-serif font-black text-2xl text-[#111111] tracking-tight mt-1">Execution Flow</h2>
            <p className="text-sm text-[#525252] mt-1">Complete each stage in order to prepare, run, and review a dispensing cycle.</p>
          </div>
          <div className="border border-[#111111] bg-[#F9F9F7] px-3 py-2 text-right font-mono text-[10px] uppercase tracking-wider">
            <span className="block text-[#737373]">CURRENT STAGE</span>
            <strong className="text-[#111111]">{isRunning ? '03 / RUNNING' : activeFlowStep === 4 ? '05 / REVIEW' : '01 / PREPARE'}</strong>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-2">
          {executionSteps.map(({ number, title, detail, path, icon: Icon }, index) => {
            const isCurrent = index + 1 === activeFlowStep;
            const isComplete = index + 1 < activeFlowStep;
            return (
              <NavLink key={path} to={path} className={`group flex min-h-[126px] flex-col justify-between border p-3 transition-all ${isCurrent ? 'border-[#0B8F87] bg-[#E4EFF1] shadow-[inset_0_-4px_0_#0B8F87]' : 'border-[#B8CCD2] bg-white hover:border-[#0B8F87] hover:-translate-y-0.5'}`}>
                <div className="flex items-center justify-between">
                  <span className={`font-mono text-xs font-bold ${isCurrent ? 'text-[#0B8F87]' : 'text-[#737373]'}`}>{number}</span>
                  <Icon size={17} className={isComplete || isCurrent ? 'text-[#0B8F87]' : 'text-[#607A83]'} />
                </div>
                <div>
                  <strong className="block text-sm font-bold text-[#111111]">{title}</strong>
                  <span className="mt-1 block text-[11px] leading-snug text-[#525252]">{detail}</span>
                </div>
                <span className="flex items-center gap-1 text-[10px] font-mono font-bold uppercase tracking-wider text-[#0B8F87]">Open <ChevronRight size={12} /></span>
              </NavLink>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#E5E5E0] pt-3 text-[11px] font-mono uppercase tracking-wider text-[#607A83]">
          <span><b className="text-[#111111]">1.</b> Prepare stock</span>
          <span><b className="text-[#111111]">2.</b> Configure dose</span>
          <span><b className="text-[#111111]">3.</b> Start machine</span>
          <span><b className="text-[#111111]">4.</b> Monitor live</span>
          <span><b className="text-[#111111]">5.</b> Review report</span>
        </div>
      </div>
      {/* Front Page Lead Headline Story */}
      <div className="bg-white border border-[#111111] p-5 hard-shadow-hover">
        <div className="flex items-center justify-between border-b border-[#111111] pb-1.5 mb-3">
          <div className="flex items-center gap-2">
            <Newspaper size={14} className="text-[#CC0000]" />
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#CC0000]">
              SPECIAL REPORT • FRONT PAGE EDITORIAL
            </span>
          </div>
          <span className="font-mono text-[10px] text-[#737373] uppercase">
            CHRONICLE ARCHIVE NO. 44-A
          </span>
        </div>

        <h2 className="font-serif font-black text-2xl sm:text-3xl lg:text-4xl text-[#111111] tracking-tight leading-tight">
          Single-Tablet Dispenser Demonstrates Fail-Safe Mechanical Accuracy
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-3 pt-3 border-t border-[#E5E5E0]">
          <div className="lg:col-span-2">
            <p className="drop-cap font-serif text-sm sm:text-base text-[#404040] leading-relaxed text-justify">
              Through the precise rotation of a 120mm radial carousel mechanism, the virtual prototype prevents multi-tablet aggregation and ensures single-unit dispensing through an isolated pocket recess. Sensors continuously verify positioning, drop transit, and home orientation to eliminate jam conditions before actuation occurs.
            </p>
          </div>
          <div className="border-l border-[#E5E5E0] pl-4 flex flex-col justify-between text-xs font-mono">
            <div>
              <span className="font-bold text-[#111111] uppercase tracking-wider block mb-1">
                DISPATCH NOTE
              </span>
              <p className="text-[#525252] font-serif italic text-xs leading-normal">
                {nextSchedule
                  ? `Next regulated delivery scheduled at ${nextSchedule.time} for "${nextSchedule.medicineName}".`
                  : 'All regulated doses up to date. Continuous cycle monitoring standby.'}
              </p>
            </div>
            <div className="mt-2 pt-2 border-t border-dashed border-[#E5E5E0] text-[10px] text-[#737373]">
              AUDITED ON: {formattedDate} • RTC: {formattedTime}
            </div>
          </div>
        </div>
      </div>

      {/* 4 Primary Broadsheet Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatusCard
          title="MECHANISM STATE"
          value={systemState.replace(/_/g, ' ')}
          subtitle="Real-time control status"
          icon={<Activity size={18} />}
          color={
            systemState === 'EMERGENCY_STOP' || systemState === 'ERROR'
              ? 'red'
              : systemState === 'JAM' || systemState === 'LOW_STOCK'
              ? 'yellow'
              : 'default'
          }
        />
        <StatusCard
          title="TOTAL INVENTORY"
          value={totalInventory}
          subtitle={`${emptySlots} empty • ${10 - emptySlots} active`}
          icon={<Package size={18} />}
          color={emptySlots > 3 ? 'yellow' : 'default'}
        />
        <StatusCard
          title="VERIFIED DOSES"
          value={totalDispensed}
          subtitle={`${totalFailed} drop faults`}
          icon={<CheckCircle size={18} />}
          color="default"
        />
        <StatusCard
          title="ACCURACY RATING"
          value={successRate}
          subtitle="Zero multi-feed tolerance"
          icon={<TrendingUp size={18} />}
          color="blue"
        />
      </div>

      {/* Main Analysis Columns */}
      <div className="flex flex-col lg:flex-row gap-4">
        {/* Left 2/3: High Contrast Technical Charts */}
        <div className="flex-1 flex flex-col gap-4 min-w-0">
          {/* Inventory Distribution Chart */}
          <div className="bg-white border border-[#111111] p-4 flex flex-col hard-shadow-hover select-none overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#111111] pb-1.5 mb-4">
              <span className="font-serif font-bold text-xs uppercase tracking-widest text-[#111111]">
                FIG. 1.1: COMPARTMENT STOCK LEDGER
              </span>
              <span className="font-mono text-[10px] text-[#737373]">10 RADIAL SLOTS</span>
            </div>

            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={inventoryData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                  <XAxis
                    dataKey="name"
                    tick={{ fill: '#111111', fontSize: 11, fontWeight: 700, fontFamily: 'monospace' }}
                    axisLine={{ stroke: '#111111', strokeWidth: 1 }}
                    tickLine={{ stroke: '#111111', strokeWidth: 1 }}
                  />
                  <YAxis
                    tick={{ fill: '#111111', fontSize: 11, fontWeight: 700, fontFamily: 'monospace' }}
                    axisLine={{ stroke: '#111111', strokeWidth: 1 }}
                    tickLine={{ stroke: '#111111', strokeWidth: 1 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#F9F9F7',
                      border: '1px solid #111111',
                      borderRadius: 0,
                      fontSize: 12,
                      fontWeight: 'bold',
                      fontFamily: 'monospace',
                      boxShadow: '3px 3px 0px 0px #111111',
                    }}
                  />
                  <Bar dataKey="qty" stroke="#111111" strokeWidth={1}>
                    {inventoryData.map((entry, i) => (
                      <Cell
                        key={i}
                        fill={entry.empty ? '#E5E5E0' : entry.low ? '#CC0000' : '#111111'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Hourly Distribution Chart */}
          <div className="bg-white border border-[#111111] p-4 flex flex-col hard-shadow-hover select-none overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#111111] pb-1.5 mb-3">
              <span className="font-serif font-bold text-xs uppercase tracking-widest text-[#111111]">
                FIG. 1.2: HOURLY DISPENSING VOLUME
              </span>
              <span className="font-mono text-[10px] text-[#737373]">24-HOUR CADENCE</span>
            </div>

            <div className="h-40 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={recentByHour} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                  <XAxis
                    dataKey="hour"
                    tick={{ fill: '#111111', fontSize: 11, fontWeight: 700, fontFamily: 'monospace' }}
                    axisLine={{ stroke: '#111111', strokeWidth: 1 }}
                    tickLine={{ stroke: '#111111', strokeWidth: 1 }}
                  />
                  <YAxis
                    tick={{ fill: '#111111', fontSize: 11, fontWeight: 700, fontFamily: 'monospace' }}
                    axisLine={{ stroke: '#111111', strokeWidth: 1 }}
                    tickLine={{ stroke: '#111111', strokeWidth: 1 }}
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#F9F9F7',
                      border: '1px solid #111111',
                      borderRadius: 0,
                      fontSize: 12,
                      fontWeight: 'bold',
                      fontFamily: 'monospace',
                      boxShadow: '3px 3px 0px 0px #111111',
                    }}
                  />
                  <Bar dataKey="count" fill="#111111" stroke="#111111" strokeWidth={1} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right 1/3: Dispense Sequence Ledger & Bulletins */}
        <div className="w-full lg:w-80 shrink-0 flex flex-col gap-4">
          <DispenseStepsPanel />

          {/* Latest Event Gazette Notice */}
          {lastEvent && (
            <div className="bg-white border border-[#111111] p-3.5 hard-shadow-hover">
              <div className="flex items-center justify-between border-b border-[#111111] pb-1 mb-2">
                <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#CC0000]">
                  DISPATCH BULLETIN
                </span>
                <span className="font-mono text-[10px] text-[#737373]">
                  {new Date(lastEvent.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <p className="font-serif text-xs text-[#111111] leading-snug">
                {lastEvent.description}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Control Station Toolbar */}
      <SimulationControls />
    </div>
  );
}
