import { useState } from 'react';
import { Trash2, Filter, BookOpen } from 'lucide-react';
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

  const severityBadge = (s: string) => {
    if (s === 'ERROR' || s === 'CRITICAL') {
      return 'bg-black text-white border-black font-black';
    }
    if (s === 'WARNING') {
      return 'bg-white text-black border-2 border-black font-bold';
    }
    return 'bg-white text-[#525252] border border-[#E5E5E5]';
  };

  return (
    <div className="space-y-6 pb-12 select-none">
      {/* Header Banner */}
      <div className="bg-white border-2 border-black p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#525252] block">
            SECTION VIII • HISTORICAL ARCHIVE
          </span>
          <h1 className="font-serif font-black text-3xl sm:text-4xl text-black tracking-tight uppercase">
            System Chronicle & Event Register
          </h1>
          <p className="font-body italic text-sm text-[#525252] mt-1 max-w-3xl leading-relaxed">
            Immutable audit log of dispensing runs, sensor transitions, stepper actuations, and fault incidents ({filtered.length} of {events.length} listed).
          </p>
        </div>

        <button
          onClick={clearEvents}
          className="btn-danger flex items-center gap-2"
        >
          <Trash2 size={13} strokeWidth={1.5} />
          <span>EXPUNGE ARCHIVE</span>
        </button>
      </div>

      {/* Query & Filter Toolbar */}
      <div className="bg-white border-2 border-black p-4 flex flex-wrap items-center gap-3 text-xs font-mono">
        <div className="flex items-center gap-2 text-black font-bold uppercase">
          <Filter size={14} strokeWidth={1.5} className="text-black" />
          <span>ARCHIVE FILTERS:</span>
        </div>

        <select
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value as EventSeverity | '')}
          className="input-monochrome py-1 px-3 text-xs cursor-pointer bg-white"
        >
          <option value="">All Severity Classes</option>
          {['INFO', 'WARNING', 'ERROR', 'CRITICAL'].map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="input-monochrome py-1 px-3 text-xs cursor-pointer bg-white"
        >
          <option value="">All Event Classifications</option>
          {[
            'DOSE_DISPENSED',
            'DOSE_FAILED',
            'MOTOR_MOVEMENT',
            'REFILL',
            'JAM',
            'EMERGENCY_STOP',
            'RESET',
            'FAULT_RECOVERY',
            'SYSTEM_STARTUP',
            'LOW_INVENTORY',
          ].map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        {(severityFilter || typeFilter) && (
          <button
            onClick={() => {
              setSeverityFilter('');
              setTypeFilter('');
            }}
            className="btn-ghost py-1 px-3 text-xs"
          >
            CLEAR FILTERS
          </button>
        )}
      </div>

      {/* Gazette Event Table */}
      <div className="bg-white border-2 border-black overflow-x-auto shadow-none">
        <table className="w-full text-xs font-mono border-collapse">
          <thead>
            <tr className="bg-white border-b-2 border-black text-black">
              <th className="py-3 px-4 text-left font-bold uppercase tracking-widest border-r-2 border-black w-28">
                TIMESTAMP
              </th>
              <th className="py-3 px-4 text-left font-bold uppercase tracking-widest border-r-2 border-black w-48">
                EVENT VECTOR
              </th>
              <th className="py-3 px-4 text-left font-bold uppercase tracking-widest border-r-2 border-black">
                DESCRIPTION & CONTEXT
              </th>
              <th className="py-3 px-4 text-center font-bold uppercase tracking-widest border-r-2 border-black w-24">
                SLOT REF
              </th>
              <th className="py-3 px-4 text-center font-bold uppercase tracking-widest w-28">
                SEVERITY
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((e) => (
              <tr
                key={e.id}
                className="border-b border-[#E5E5E5] hover:bg-[#F5F5F5] transition-colors duration-100"
              >
                <td className="py-3 px-4 border-r border-[#E5E5E5] font-bold text-black whitespace-nowrap">
                  {new Date(e.timestamp).toLocaleTimeString('en-US', {
                    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
                  })}
                </td>
                <td className="py-3 px-4 border-r border-[#E5E5E5] font-bold text-black uppercase">
                  {e.type.replace(/_/g, ' ')}
                </td>
                <td className="py-3 px-4 border-r border-[#E5E5E5] font-body text-sm text-black">
                  {e.description}
                </td>
                <td className="py-3 px-4 text-center border-r border-[#E5E5E5] font-bold text-black">
                  {e.slotId != null ? `SLOT ${e.slotId}` : '—'}
                </td>
                <td className="py-3 px-4 text-center">
                  <span
                    className={`inline-block px-2.5 py-0.5 border text-[10px] uppercase tracking-wider ${severityBadge(
                      e.severity
                    )}`}
                  >
                    {e.severity}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-[#525252] gap-2">
            <BookOpen size={32} strokeWidth={1.5} />
            <p className="font-serif italic text-sm">No historical log entries match the active criteria</p>
          </div>
        )}
      </div>
    </div>
  );
}
