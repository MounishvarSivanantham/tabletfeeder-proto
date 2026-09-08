import { useSimulationStore } from '../../stores/simulationStore';
import { AlertCircle, Info, AlertTriangle } from 'lucide-react';
import type { EventSeverity } from '../../types';

const severityIcons: Record<EventSeverity, typeof Info> = {
  INFO: Info,
  WARNING: AlertTriangle,
  ERROR: AlertCircle,
  CRITICAL: AlertCircle,
};

const severityColors: Record<EventSeverity, string> = {
  INFO: 'text-blue-400',
  WARNING: 'text-yellow-400',
  ERROR: 'text-red-400',
  CRITICAL: 'text-red-500',
};

export function TimelinePanel() {
  const events = useSimulationStore((s) => s.events);
  const recent = events.slice(0, 15);

  return (
    <div className="panel-card h-full flex flex-col">
      <div className="label-mono mb-3">Simulation Timeline</div>
      <div className="flex-1 overflow-y-auto space-y-1">
        {recent.length === 0 && (
          <div className="text-xs text-slate-600 text-center py-4">No events yet</div>
        )}
        {recent.map((event) => {
          const Icon = severityIcons[event.severity];
          const color = severityColors[event.severity];
          const time = new Date(event.timestamp).toLocaleTimeString('en-US', {
            hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
          });
          return (
            <div key={event.id} className="flex items-start gap-2 py-1.5 border-b border-panel-700 last:border-0 animate-fade-in">
              <Icon size={12} className={`${color} mt-0.5 shrink-0`} />
              <div className="flex-1 min-w-0">
                <div className="text-xs text-slate-300 truncate">{event.description}</div>
                <div className="text-xs text-slate-600 font-mono">{time}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

