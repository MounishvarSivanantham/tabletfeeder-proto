import { ReactNode } from 'react';

interface StatusCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: ReactNode;
  color?: 'green' | 'blue' | 'yellow' | 'red' | 'cyan' | 'default';
  className?: string;
}

const colorMap = {
  green: 'border-green-500/30 bg-green-500/5',
  blue: 'border-blue-500/30 bg-blue-500/5',
  yellow: 'border-yellow-500/30 bg-yellow-500/5',
  red: 'border-red-500/30 bg-red-500/5',
  cyan: 'border-cyan-500/30 bg-cyan-500/5',
  default: 'border-panel-600 bg-panel-800',
};

const valueColorMap = {
  green: 'text-green-400',
  blue: 'text-blue-400',
  yellow: 'text-yellow-400',
  red: 'text-red-400',
  cyan: 'text-cyan-400',
  default: 'text-slate-100',
};

export function StatusCard({ title, value, subtitle, icon, color = 'default', className = '' }: StatusCardProps) {
  return (
    <div className={`rounded-lg border p-4 ${colorMap[color]} ${className}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="label-mono mb-1">{title}</p>
          <p className={`text-2xl font-bold font-mono ${valueColorMap[color]}`}>{value}</p>
          {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
        </div>
        {icon && <div className="text-slate-500">{icon}</div>}
      </div>
    </div>
  );
}

