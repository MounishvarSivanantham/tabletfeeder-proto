import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Cpu,
  Wrench,
  Pill,
  Calendar,
  Package,
  Radio,
  List,
  BarChart3,
  Settings,
  Zap,
} from 'lucide-react';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/simulator', label: 'Simulator', icon: Cpu },
  { path: '/mechanism', label: 'Mechanism', icon: Wrench },
  { path: '/medicines', label: 'Medicines', icon: Pill },
  { path: '/schedule', label: 'Schedule', icon: Calendar },
  { path: '/inventory', label: 'Inventory', icon: Package },
  { path: '/sensors', label: 'Sensors', icon: Radio },
  { path: '/events', label: 'Events', icon: List },
  { path: '/analytics', label: 'Analytics', icon: BarChart3 },
  { path: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar() {
  return (
    <aside className="w-16 lg:w-56 flex flex-col bg-panel-800 border-r border-panel-600 shrink-0">
      {/* Logo area */}
      <div className="p-4 border-b border-panel-600 flex items-center gap-3">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shrink-0">
          <Zap size={16} className="text-white" />
        </div>
        <div className="hidden lg:block">
          <div className="text-xs font-mono font-bold text-blue-400 uppercase tracking-widest">STF</div>
          <div className="text-xs text-slate-500">Tablet Feeder</div>
        </div>
      </div>

      {/* Nav items */}
      <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
        {navItems.map(({ path, label, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-600/20 text-blue-400 border border-blue-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-panel-700'
              }`
            }
          >
            <Icon size={18} className="shrink-0" />
            <span className="hidden lg:block">{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Version */}
      <div className="p-3 border-t border-panel-600">
        <div className="hidden lg:block text-xs text-slate-600 font-mono">v1.0.0 · Simulation</div>
      </div>
    </aside>
  );
}
