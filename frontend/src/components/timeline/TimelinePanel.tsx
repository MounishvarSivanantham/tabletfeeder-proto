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
    <div className="bg-white border border-[#111111] p-3 h-full flex flex-col hard-shadow-hover select-none">
      <div className="flex items-center justify-between border-b border-[#111111] pb-1.5 mb-2">
        <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#111111]">
          EVENT CHRONICLE
        </span>
        <span className="text-[10px] font-mono text-[#737373]">RECENT</span>
      </div>

      <div className="flex-1 overflow-y-auto space-y-1">
        {recent.length === 0 ? (
          <div className="text-xs font-serif italic text-[#737373] text-center py-6">
            Chronicle empty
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
                className={`flex items-start gap-2 py-1.5 px-1.5 border-b border-[#E5E5E0] last:border-b-0 text-xs ${
                  isError ? 'bg-[#CC0000]/5 text-[#CC0000]' : 'text-[#111111]'
                }`}
              >
                <Icon
                  size={12}
                  className={`mt-0.5 shrink-0 ${
                    isError ? 'text-[#CC0000]' : isWarning ? 'text-[#737373]' : 'text-[#111111]'
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <div className="font-sans font-medium truncate">{event.description}</div>
                  <div className="font-mono text-[10px] text-[#737373]">{time}</div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

