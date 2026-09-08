interface SensorCardProps {
  label: string;
  value: string;
  description?: string;
}

const stateStyles: Record<string, { dot: string; text: string; bg: string }> = {
  ACTIVE:       { dot: 'bg-green-400', text: 'text-green-400', bg: 'bg-green-400/10 border-green-400/30' },
  INACTIVE:     { dot: 'bg-slate-500', text: 'text-slate-400', bg: 'bg-slate-500/10 border-slate-500/30' },
  DETECTED:     { dot: 'bg-green-400 animate-pulse', text: 'text-green-400', bg: 'bg-green-400/10 border-green-400/30' },
  NOT_DETECTED: { dot: 'bg-slate-600', text: 'text-slate-500', bg: 'bg-slate-600/10 border-slate-600/30' },
  OCCUPIED:     { dot: 'bg-blue-400', text: 'text-blue-400', bg: 'bg-blue-400/10 border-blue-400/30' },
  EMPTY:        { dot: 'bg-yellow-400', text: 'text-yellow-400', bg: 'bg-yellow-400/10 border-yellow-400/30' },
  UNKNOWN:      { dot: 'bg-slate-500', text: 'text-slate-400', bg: 'bg-slate-500/10 border-slate-500/30' },
  CLEAR:        { dot: 'bg-green-400', text: 'text-green-400', bg: 'bg-green-400/10 border-green-400/30' },
  JAMMED:       { dot: 'bg-red-500 animate-pulse', text: 'text-red-400', bg: 'bg-red-400/10 border-red-400/30' },
  FAULT:        { dot: 'bg-red-500 animate-pulse', text: 'text-red-400', bg: 'bg-red-400/10 border-red-400/30' },
};

export function SensorCard({ label, value, description }: SensorCardProps) {
  const style = stateStyles[value] ?? stateStyles.UNKNOWN;

  return (
    <div className={`rounded-lg border p-3 ${style.bg}`}>
      <p className="label-mono mb-2">{label}</p>
      <div className="flex items-center gap-2">
        <span className={`w-2.5 h-2.5 rounded-full ${style.dot} shrink-0`} />
        <span className={`text-sm font-mono font-bold ${style.text}`}>{value}</span>
      </div>
      {description && <p className="text-xs text-slate-500 mt-1">{description}</p>}
    </div>
  );
}

