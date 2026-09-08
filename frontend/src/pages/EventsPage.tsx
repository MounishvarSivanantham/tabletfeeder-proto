import { useState } from 'react';
import { Trash2, Filter, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import { useSimulation } from '../hooks/useSimulation';
import type { EventSeverity } from '../types';

export function EventsPage() {
  const { events, clearEvents } = useSimulation();
  const [severityFilter, setSeverityFilter] = useState<EventSeverity | ''>('');
  const [typeFilter, setTypeFilter] = useState('');

  const filtered = events.filter((e) => {
    if (severityFilter && e.severity !== severityFilter) return false;
    if (typeFilter && e.type !== typeFilter) return false;
    return true;
  });

  const severityIcon = (s: string) => {
    if (s === 'ERROR' || s === 'CRITICAL') return <AlertCircle size={12} className="text-red-400 shrink-0" />;
    if (s === 'WARNING') return <AlertTriangle size={12} className="text-yellow-400 shrink-0" />;
    return <Info size={12} className="text-blue-400 shrink-0" />;
  };

  const severityBadge = (s: string) => {
    const map: Record<string, string> = {
      INFO: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
      WARNING: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
      ERROR: 'text-red-400 bg-red-400/10 border-red-400/20',
      CRITICAL: 'text-red-500 bg-red-500/20 border-red-500/40',
    };
    return map[s] ?? 'text-slate-400 bg-slate-700 border-slate-600';
  };

  return (
    <div className="h-full flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-100">Event Log</h2>
          <p className="text-xs text-slate-500">{filtered.length} / {events.length} events</p>
        </div>
        <button onClick={clearEvents} className="btn-danger flex items-center gap-2 text-xs">
          <Trash2 size={12} /> Clear All
        </button>
      </div>

      <div className="panel-card">
        <div className="flex items-center gap-3 flex-wrap">
          <Filter size={14} className="text-slate-500" />
          <select value={severityFilter} onChange={(e) => setSeverityFilter(e.target.value as EventSeverity | '')}
            className="bg-panel-700 border border-panel-600 rounded px-2 py-1 text-xs text-slate-200 focus:border-blue-500 outline-none font-mono">
            <option value="">All Severities</option>
            {['INFO', 'WARNING', 'ERROR', 'CRITICAL'].map((s) => <option key={s}>{s}</option>)}
          </select>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}
            className="bg-panel-700 border border-panel-600 rounded px-2 py-1 text-xs text-slate-200 focus:border-blue-500 outline-none font-mono">
            <option value="">All Types</option>
            {['DOSE_DISPENSED','DOSE_FAILED','MOTOR_MOVEMENT','REFILL','JAM','EMERGENCY_STOP','RESET','FAULT_RECOVERY','SYSTEM_STARTUP','LOW_INVENTORY'].map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          {(severityFilter || typeFilter) && (
            <button onClick={() => { setSeverityFilter(''); setTypeFilter(''); }} className="text-xs text-slate-400 hover:text-slate-200">Clear filters</button>
          )}
        </div>
      </div>

      <div className="panel-card flex-1 overflow-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-panel-600">
              {['', 'Timestamp', 'Type', 'Description', 'Severity', 'Status'].map((h) => (
                <th key={h} className="text-left label-mono py-2 px-2">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((event) => (
              <tr key={event.id} className="border-b border-panel-700 hover:bg-panel-700/30">
                <td className="py-2 px-2">{severityIcon(event.severity)}</td>
                <td className="py-2 px-2 font-mono text-slate-500">{new Date(event.timestamp).toLocaleTimeString('en-US', { hour12: false })}</td>
                <td className="py-2 px-2 font-mono text-slate-400 text-[10px]">{event.type}</td>
                <td className="py-2 px-2 text-slate-300 max-w-xs truncate">{event.description}</td>
                <td className="py-2 px-2"><span className={`status-indicator border ${severityBadge(event.severity)}`}>{event.severity}</span></td>
                <td className="py-2 px-2"><span className={`font-mono ${
                  event.status === 'FAILED' ? 'text-red-400' : event.status === 'OK' ? 'text-green-400' : 'text-slate-400'
                }`}>{event.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <div className="text-center py-12 text-slate-500 text-sm">No events match filters</div>}
      </div>
    </div>
  );
}
