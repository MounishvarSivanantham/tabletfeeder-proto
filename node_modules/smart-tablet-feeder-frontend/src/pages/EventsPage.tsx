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
      return 'bg-[#CC0000] text-white border-[#CC0000] font-bold';
    }
    if (s === 'WARNING') {
      return 'bg-[#E5E5E0] text-[#111111] border-[#111111] font-bold';
    }
    return 'bg-[#F9F9F7] text-[#525252] border-[#111111]';
  };

  return (
    <div className="space-y-4 pb-8 select-none">
      {/* Header Banner */}
      <div className="bg-white border border-[#111111] p-5 hard-shadow-hover flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#CC0000]">
            SECTION VIII • HISTORICAL ARCHIVE
          </span>
          <h2 className="font-serif font-black text-2xl text-[#111111] tracking-tight">
            System Chronicle & Event Register
          </h2>
          <p className="font-serif italic text-xs text-[#525252] mt-0.5">
            Immutable audit log of dispensing runs, sensor transitions, stepper actuations, and fault incidents ({filtered.length} of {events.length} listed).
          </p>
        </div>

        <button
          onClick={clearEvents}
          className="btn-danger flex items-center gap-2"
        >
          <Trash2 size={13} />
          <span>EXPUNGE ARCHIVE</span>
        </button>
      </div>

      {/* Query & Filter Toolbar */}
      <div className="bg-white border border-[#111111] p-3 hard-shadow-hover flex flex-wrap items-center gap-3 text-xs font-mono">
        <div className="flex items-center gap-1.5 text-[#111111] font-bold uppercase">
          <Filter size={14} className="text-[#CC0000]" />
          <span>ARCHIVE FILTERS:</span>
        </div>

        <select
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value as EventSeverity | '')}
          className="input-newsprint py-1 px-2.5 text-xs cursor-pointer"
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
          className="input-newsprint py-1 px-2.5 text-xs cursor-pointer"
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
            className="btn-ghost py-1 px-3 text-[11px]"
          >
            CLEAR FILTERS
          </button>
        )}
      </div>

      {/* Gazette Event Table */}
      <div className="bg-white border border-[#111111] overflow-x-auto hard-shadow-hover">
        <table className="w-full text-xs font-mono border-collapse">
          <thead>
            <tr className="bg-[#F9F9F7] border-b-2 border-[#111111] text-[#111111]">
              <th className="py-2.5 px-3 text-left font-bold uppercase tracking-widest border-r border-[#111111] w-24">
                TIMESTAMP
              </th>
              <th className="py-2.5 px-3 text-left font-bold uppercase tracking-widest border-r border-[#111111] w-40">
                EVENT VECTOR
              </th>
              <th className="py-2.5 px-3 text-left font-bold uppercase tracking-widest border-r border-[#111111]">
                HISTORICAL RECORD
              </th>
              <th className="py-2.5 px-3 text-left font-bold uppercase tracking-widest border-r border-[#111111] w-24">
                SEVERITY
              </th>
              <th className="py-2.5 px-3 text-center font-bold uppercase tracking-widest w-20">
                OUTCOME
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((event) => {
              const isError = event.severity === 'ERROR' || event.severity === 'CRITICAL';

              return (
                <tr
                  key={event.id}
                  className={`border-b border-[#E5E5E0] hover:bg-[#F9F9F7] transition-colors ${
                    isError ? 'bg-[#CC0000]/5' : ''
                  }`}
                >
                  <td className="py-2.5 px-3 border-r border-[#E5E5E0] font-bold text-[#111111]">
                    {new Date(event.timestamp).toLocaleTimeString('en-US', { hour12: false })}
                  </td>
                  <td className="py-2.5 px-3 border-r border-[#E5E5E0] text-[11px] text-[#525252]">
                    {event.type}
                  </td>
                  <td className="py-2.5 px-3 border-r border-[#E5E5E0] font-serif text-sm text-[#111111]">
                    {event.description}
                  </td>
                  <td className="py-2.5 px-3 border-r border-[#E5E5E0]">
                    <span
                      className={`inline-block px-2 py-0.5 border text-[10px] font-mono tracking-wider ${severityBadge(
                        event.severity
                      )}`}
                    >
                      {event.severity}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-center font-bold">
                    <span
                      className={
                        event.status === 'FAILED'
                          ? 'text-[#CC0000]'
                          : event.status === 'OK'
                          ? 'text-[#111111]'
                          : 'text-[#737373]'
                      }
                    >
                      {event.status}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-[#737373] gap-2">
            <BookOpen size={32} />
            <p className="font-serif italic text-sm">No historical incidents recorded matching parameters</p>
          </div>
        )}
      </div>
    </div>
  );
}
