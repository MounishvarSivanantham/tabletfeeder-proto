import { useMemo } from 'react';
import { useSimulation } from '../hooks/useSimulation';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { StatusCard } from '../components/cards/StatusCard';
import { TrendingUp, CheckCircle, AlertOctagon, BarChart2 } from 'lucide-react';

const MONOCHROME_CHART_COLORS = ['#000000', '#262626', '#525252', '#737373', '#A3A3A3', '#E5E5E5'];

export function AnalyticsPage() {
  const { events, medicines, slots, totalDispensed, totalFailed } = useSimulation();

  const faultEvents = useMemo(
    () => events.filter((e) => e.severity === 'ERROR' || e.severity === 'CRITICAL'),
    [events]
  );

  const byMedicine = useMemo(() => {
    const counts: Record<string, number> = {};
    events
      .filter((e) => e.type === 'DOSE_DISPENSED' && e.medicineId)
      .forEach((e) => {
        counts[e.medicineId!] = (counts[e.medicineId!] ?? 0) + 1;
      });
    return medicines
      .map((m, i) => ({
        name: m.name.replace('Medicine ', 'Med. '),
        count: counts[m.id] ?? 0,
        color: MONOCHROME_CHART_COLORS[i % MONOCHROME_CHART_COLORS.length],
      }))
      .sort((a, b) => b.count - a.count);
  }, [events, medicines]);

  const pieData = [
    { name: 'Successful', value: totalDispensed, color: '#000000' },
    { name: 'Drop Faults', value: totalFailed, color: '#FFFFFF' },
  ].filter((d) => d.value > 0);

  const inventoryData = slots.map((s) => ({
    name: `S${s.id}`,
    remaining: s.quantity,
    used: s.capacity - s.quantity,
  }));

  const successRate =
    totalDispensed + totalFailed > 0
      ? Math.round((totalDispensed / (totalDispensed + totalFailed)) * 100)
      : 100;

  return (
    <div className="space-y-6 pb-12 select-none">
      {/* Header Banner */}
      <div className="bg-white border-2 border-black p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#525252] block">
            SECTION IX • STATISTICAL AUDIT
          </span>
          <h1 className="font-serif font-black text-3xl sm:text-4xl text-black tracking-tight uppercase">
            Performance Ledger & Actuation Yield
          </h1>
          <p className="font-body italic text-sm text-[#525252] mt-1 max-w-3xl leading-relaxed">
            Operational yield, dispensation reliability ratios, and radial compartment turnover audit.
          </p>
        </div>

        <div className="flex items-center gap-2.5 font-mono text-xs border-2 border-black px-4 py-2 bg-white">
          <BarChart2 size={14} strokeWidth={1.5} className="text-black" />
          <span className="font-bold text-black uppercase">CONTINUOUS TELEMETRY AUDIT</span>
        </div>
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatusCard
          title="TOTAL DISPENSED"
          value={totalDispensed}
          subtitle="All confirmed delivery cycles"
          icon={<CheckCircle size={18} strokeWidth={1.5} />}
          color="default"
        />
        <StatusCard
          title="ACTUATION FAULTS"
          value={totalFailed}
          subtitle="Interrupted drop sequences"
          icon={<AlertOctagon size={18} strokeWidth={1.5} />}
          color={totalFailed > 0 ? 'red' : 'default'}
        />
        <StatusCard
          title="DELIVERY YIELD"
          value={`${successRate}%`}
          subtitle="Continuous single-drop fidelity"
          icon={<TrendingUp size={18} strokeWidth={1.5} />}
          color="default"
        />
        <StatusCard
          title="HAZARD INCIDENTS"
          value={faultEvents.length}
          subtitle="System diagnostic events"
          icon={<AlertOctagon size={18} strokeWidth={1.5} />}
          color={faultEvents.length > 0 ? 'red' : 'default'}
        />
      </div>

      {/* Main Analytics Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Dispenses by Medicine */}
        <div className="bg-white border-2 border-black p-5 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b-2 border-black pb-2 mb-4">
            <span className="font-serif font-black text-xs uppercase tracking-widest text-black">
              FIG. 4.1: DISPENSING VOLUME BY PHARMACEUTICAL
            </span>
            <span className="font-mono text-[10px] text-[#525252] font-bold">ITEM REGISTER</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byMedicine} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#000000', fontSize: 10, fontWeight: 700, fontFamily: 'JetBrains Mono' }}
                  axisLine={{ stroke: '#000000', strokeWidth: 1.5 }}
                  tickLine={{ stroke: '#000000', strokeWidth: 1.5 }}
                />
                <YAxis
                  tick={{ fill: '#000000', fontSize: 11, fontWeight: 700, fontFamily: 'JetBrains Mono' }}
                  axisLine={{ stroke: '#000000', strokeWidth: 1.5 }}
                  tickLine={{ stroke: '#000000', strokeWidth: 1.5 }}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#000000',
                    color: '#FFFFFF',
                    border: '2px solid #000000',
                    borderRadius: 0,
                    fontSize: 12,
                    fontWeight: 'bold',
                    fontFamily: 'JetBrains Mono',
                    boxShadow: 'none',
                  }}
                />
                <Bar dataKey="count" stroke="#000000" strokeWidth={1.5}>
                  {byMedicine.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Success / Failure Ratio */}
        <div className="bg-white border-2 border-black p-5 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b-2 border-black pb-2 mb-4">
            <span className="font-serif font-black text-xs uppercase tracking-widest text-black">
              FIG. 4.2: SUCCESSFUL VS FAULT RATIO
            </span>
            <span className="font-mono text-[10px] text-[#525252] font-bold">BREAKDOWN</span>
          </div>

          {pieData.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                    stroke="#000000"
                    strokeWidth={2}
                  >
                    {pieData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Legend
                    wrapperStyle={{
                      fontSize: 11,
                      fontFamily: 'JetBrains Mono',
                      fontWeight: 700,
                      color: '#000000',
                    }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#000000',
                      color: '#FFFFFF',
                      border: '2px solid #000000',
                      borderRadius: 0,
                      fontSize: 12,
                      fontWeight: 'bold',
                      fontFamily: 'JetBrains Mono',
                      boxShadow: 'none',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center font-serif italic text-sm text-[#525252]">
              Awaiting dispense sequence execution to render yield ratio.
            </div>
          )}
        </div>

        {/* Remaining vs Used Stacked Bar */}
        <div className="bg-white border-2 border-black p-5 col-span-1 md:col-span-2 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b-2 border-black pb-2 mb-4">
            <span className="font-serif font-black text-xs uppercase tracking-widest text-black">
              FIG. 4.3: RADIAL COMPARTMENT CONSUMPTION (REMAINING VS USED)
            </span>
            <span className="font-mono text-[10px] text-[#525252] font-bold">10 COLUMNS</span>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={inventoryData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#000000', fontSize: 11, fontWeight: 700, fontFamily: 'JetBrains Mono' }}
                  axisLine={{ stroke: '#000000', strokeWidth: 1.5 }}
                  tickLine={{ stroke: '#000000', strokeWidth: 1.5 }}
                />
                <YAxis
                  tick={{ fill: '#000000', fontSize: 11, fontWeight: 700, fontFamily: 'JetBrains Mono' }}
                  axisLine={{ stroke: '#000000', strokeWidth: 1.5 }}
                  tickLine={{ stroke: '#000000', strokeWidth: 1.5 }}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#000000',
                    color: '#FFFFFF',
                    border: '2px solid #000000',
                    borderRadius: 0,
                    fontSize: 12,
                    fontWeight: 'bold',
                    fontFamily: 'JetBrains Mono',
                    boxShadow: 'none',
                  }}
                />
                <Legend
                  wrapperStyle={{
                    fontSize: 11,
                    fontFamily: 'JetBrains Mono',
                    fontWeight: 700,
                    color: '#000000',
                  }}
                />
                <Bar dataKey="remaining" name="In Storage" fill="#000000" stackId="a" stroke="#000000" strokeWidth={1.5} />
                <Bar dataKey="used" name="Dispensed" fill="#FFFFFF" stackId="a" stroke="#000000" strokeWidth={1.5} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
