import { useMemo } from 'react';
import { useSimulation } from '../hooks/useSimulation';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { StatusCard } from '../components/cards/StatusCard';
import { TrendingUp, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';

const CHART_COLORS = ['#3b82f6', '#22c55e', '#f472b6', '#fb923c', '#a78bfa'];

export function AnalyticsPage() {
  const { events, medicines, slots, totalDispensed, totalFailed } = useSimulation();

  const faultEvents = useMemo(() => events.filter((e) => e.severity === 'ERROR' || e.severity === 'CRITICAL'), [events]);

  const byMedicine = useMemo(() => {
    const counts: Record<string, number> = {};
    events.filter((e) => e.type === 'DOSE_DISPENSED' && e.medicineId).forEach((e) => {
      counts[e.medicineId!] = (counts[e.medicineId!] ?? 0) + 1;
    });
    return medicines.map((m, i) => ({
      name: m.name.replace('Medicine ', 'Med. '),
      count: counts[m.id] ?? 0,
      color: CHART_COLORS[i % CHART_COLORS.length],
    })).sort((a, b) => b.count - a.count);
  }, [events, medicines]);

  const pieData = [
    { name: 'Successful', value: totalDispensed, color: '#22c55e' },
    { name: 'Failed', value: totalFailed, color: '#ef4444' },
  ].filter((d) => d.value > 0);

  const inventoryData = slots.map((s) => ({
    name: `S${s.id}`,
    remaining: s.quantity,
    used: s.capacity - s.quantity,
  }));

  const successRate = totalDispensed + totalFailed > 0
    ? Math.round((totalDispensed / (totalDispensed + totalFailed)) * 100)
    : 100;

  return (
    <div className="h-full flex flex-col gap-4 overflow-y-auto">
      <div>
        <h2 className="text-lg font-bold text-slate-100">Analytics</h2>
        <p className="text-xs text-slate-500">Real-time simulation statistics</p>
      </div>
      <div className="grid grid-cols-4 gap-3">
        <StatusCard title="TOTAL DISPENSED" value={totalDispensed} icon={<CheckCircle size={18} />} color="green" />
        <StatusCard title="FAILED" value={totalFailed} icon={<XCircle size={18} />} color={totalFailed > 0 ? 'red' : 'default'} />
        <StatusCard title="SUCCESS RATE" value={`${successRate}%`} icon={<TrendingUp size={18} />} color="cyan" />
        <StatusCard title="FAULT EVENTS" value={faultEvents.length} icon={<AlertTriangle size={18} />} color={faultEvents.length > 0 ? 'yellow' : 'default'} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="panel-card">
          <div className="label-mono mb-3">Dispenses by Medicine</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={byMedicine} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'monospace' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: 6, fontSize: 11 }} />
              <Bar dataKey="count" radius={[3, 3, 0, 0]}>
                {byMedicine.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="panel-card">
          <div className="label-mono mb-3">Success / Failure Ratio</div>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                  {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, fontFamily: 'monospace', color: '#94a3b8' }} />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: 6, fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-slate-600 text-sm">No dispense data yet — run a dispense sequence</div>
          )}
        </div>
        <div className="panel-card col-span-2">
          <div className="label-mono mb-3">Slot Inventory — Remaining vs Used</div>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={inventoryData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'monospace' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: 6, fontSize: 11 }} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: '#94a3b8' }} />
              <Bar dataKey="remaining" name="Remaining" fill="#3b82f6" stackId="a" />
              <Bar dataKey="used" name="Used" fill="#334155" stackId="a" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
