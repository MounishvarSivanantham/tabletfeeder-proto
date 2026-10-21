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
  const isAlert = color === 'red';

  return (
    <div
      className={`group p-5 rounded-xl bg-white border border-slate-200 hover:border-sky-400 hover:shadow-md transition-all relative flex flex-col justify-between text-slate-900 shadow-sm ${
        isAlert ? 'border-t-4 border-t-rose-500' : ''
      } ${className}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-2 transition-colors">
            {title}
          </p>
          <div className="font-display text-3xl sm:text-4xl font-black tracking-tight leading-none text-slate-900">
            {value}
          </div>
        </div>

        {icon && (
          <div className="w-10 h-10 rounded-xl border border-sky-100 flex items-center justify-center shrink-0 bg-sky-50 text-sky-600 group-hover:border-sky-300 group-hover:bg-sky-100 transition-all shadow-sm">
            {icon}
          </div>
        )}
      </div>

      {subtitle && (
        <div className="mt-4 pt-2 border-t border-slate-100 font-mono text-[10px] uppercase tracking-wider text-slate-500 transition-colors">
          {subtitle}
        </div>
      )}
    </div>
  );
}
