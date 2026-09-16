interface SensorCardProps {
  label: string;
  value: string;
  description?: string;
}

export function SensorCard({ label, value, description }: SensorCardProps) {
  const isFault = value === 'JAMMED' || value === 'FAULT';
  const isActive = value === 'ACTIVE' || value === 'DETECTED' || value === 'OCCUPIED' || value === 'CLEAR';

  return (
    <div
      className={`p-4 bg-white border border-[#111111] hard-shadow-hover relative flex flex-col justify-between ${
        isFault ? 'border-t-4 border-t-[#CC0000]' : ''
      }`}
    >
      <div>
        <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#737373]">
          {label}
        </span>
        <div className="flex items-center gap-2 mt-2">
          <span
            className={`w-2 h-2 shrink-0 ${
              isFault
                ? 'bg-[#CC0000] animate-pulse'
                : isActive
                ? 'bg-[#111111]'
                : 'bg-[#A3A3A3]'
            }`}
          />
          <span
            className={`font-mono text-sm font-bold uppercase tracking-wider ${
              isFault ? 'text-[#CC0000]' : 'text-[#111111]'
            }`}
          >
            {value.replace('_', ' ')}
          </span>
        </div>
      </div>

      {description && (
        <p className="font-serif italic text-xs text-[#525252] mt-2 pt-2 border-t border-[#E5E5E0]">
          {description}
        </p>
      )}
    </div>
  );
}

