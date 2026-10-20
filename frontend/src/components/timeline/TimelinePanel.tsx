import { useSimulationStore } from '../../stores/simulationStore';
import { AlertCircle, Info, AlertTriangle } from 'lucide-react';
import type { EventSeverity } from '../../types';

const severityIcons: Record<EventSeverity, typeof Info> = {
  INFO: Info,
  WARNING: AlertTriangle,
  ERROR: AlertCircle,
  CRITICAL: AlertCircle,
};

export function TimelinePanel() {
  const events = useSimulationStore((s) => s.events);
  const recent = events.slice(0, 15);

  return (
    <div className="bg-white border-2 border-black p-4 h-full flex flex-col select-none shadow-none">
      <div className="flex items-center justify-between border-b-2 border-black pb-2 mb-3">
        <span className="font-mono text-xs font-bold uppercase tracking-widest text-black">
          EVENT CHRONICLE
        </span>
        <span className="text-[10px] font-mono text-[#525252] uppercase">RECENT 15</span>
      </div>

      <div className="flex-1 overflow-y-auto space-y-1">
        {recent.length === 0 ? (
          <div className="text-xs font-serif italic text-[#525252] text-center py-6">
            Chronicle empty. All mechanisms nominal.
          </div>
        ) : (
          recent.map((event) => {
            const Icon = severityIcons[event.severity];
            const isError = event.severity === 'ERROR' || event.severity === 'CRITICAL';
            const isWarning = event.severity === 'WARNING';
            const time = new Date(event.timestamp).toLocaleTimeString('en-US', {
              hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
            });

            return (
              <div
                key={event.id}
                className={`flex items-start gap-2.5 py-2 px-2 border-b border-[#E5E5E5] last:border-b-0 text-xs transition-colors duration-100 ${
                  isError
                    ? 'bg-black text-white font-bold'
                    : isWarning
                    ? 'bg-[#F5F5F5] text-black'
                    : 'text-black hover:bg-[#F5F5F5]'
                }`}
              >
                <Icon
                  size={13}
                  strokeWidth={1.5}
                  className={`mt-0.5 shrink-0 ${isError ? 'text-white' : 'text-black'}`}
                />
                <div className="flex-1 min-w-0">
                  <div className="font-body font-medium truncate">{event.description}</div>
                  <div className={`font-mono text-[10px] ${isError ? 'text-white/70' : 'text-[#525252]'}`}>
                    {time}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
