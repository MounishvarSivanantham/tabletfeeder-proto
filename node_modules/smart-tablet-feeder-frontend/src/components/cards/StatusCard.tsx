import { ReactNode } from 'react';

interface StatusCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: ReactNode;
  color?: 'green' | 'blue' | 'yellow' | 'red' | 'cyan' | 'default';
  className?: string;
}

export function StatusCard({
  title,
  value,
  subtitle,
  icon,
  color = 'default',
  className = '',
}: StatusCardProps) {
  const isRed = color === 'red';
  const isSpecial = color === 'yellow' || color === 'blue';

  return (
    <div
      className={`p-5 bg-white border border-[#111111] hard-shadow-hover relative flex flex-col justify-between ${
        isRed ? 'border-t-4 border-t-[#CC0000]' : ''
      } ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#737373] mb-1">
            {title}
          </p>
          <div
            className={`font-serif text-3xl sm:text-4xl font-black tracking-tight leading-none ${
              isRed ? 'text-[#CC0000]' : 'text-[#111111]'
            }`}
          >
            {value}
          </div>
        </div>

        {icon && (
          <div
            className={`w-9 h-9 border border-[#111111] flex items-center justify-center shrink-0 transition-colors ${
              isRed
                ? 'bg-[#CC0000] text-white'
                : isSpecial
                ? 'bg-[#111111] text-[#F9F9F7]'
                : 'bg-[#F9F9F7] text-[#111111]'
            }`}
          >
            {icon}
          </div>
        )}
      </div>

      {subtitle && (
        <div className="mt-3 pt-2 border-t border-[#E5E5E0] font-mono text-[10px] uppercase tracking-wider text-[#525252]">
          {subtitle}
        </div>
      )}
    </div>
  );
}

