interface SensorCardProps {
  label: string;
  value: string;
  description?: string;
}

export function SensorCard({ label, value, description }: SensorCardProps) {
  const isFault = value === 'JAMMED' || value === 'FAULT' || value === 'ERROR';
  const isDropDetected = value === 'DETECTED';
  const isClear = value === 'CLEAR' || value === 'IDLE' || value === 'NORMAL';

  let dotColor = 'bg-slate-400';
  let valueColor = 'text-slate-800';
  let borderColor = 'border-slate-200';
  let bgColor = 'bg-white';

  if (isFault) {
    dotColor = 'bg-rose-600 animate-ping';
    valueColor = 'text-rose-700 font-bold';
    borderColor = 'border-rose-300';
    bgColor = 'bg-rose-50/50';
  } else if (isDropDetected) {
    dotColor = 'bg-teal-600 animate-pulse';
    valueColor = 'text-teal-700 font-bold';
    borderColor = 'border-teal-300';
    bgColor = 'bg-teal-50/50';
  } else if (isClear) {
    dotColor = 'bg-emerald-500';
    valueColor = 'text-emerald-700 font-semibold';
  }

  return (
    <div
      className={`group p-5 rounded-xl border ${borderColor} ${bgColor} hover:border-sky-400 hover:shadow-md transition-all relative flex flex-col justify-between shadow-sm`}
    >
      <div>
        <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500">
          {label}
        </span>
        <div className="flex items-center gap-2.5 mt-2">
          <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${dotColor}`} />
          <span className={`font-mono text-sm uppercase tracking-wider ${valueColor}`}>
            {value.replace('_', ' ')}
          </span>
        </div>
      </div>

      {description && (
        <p className="font-sans text-xs text-slate-500 mt-3 pt-2 border-t border-slate-100 transition-colors">
          {description}
        </p>
      )}
    </div>
  );
}
