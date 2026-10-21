import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Cpu,
  Pill,
  Calendar,
  Package,
  Radio,
  List,
  BarChart3,
  Wrench,
  Settings,
  ClipboardList,
  Home,
  ChevronRight,
  QrCode,
  Sparkles,
} from 'lucide-react';

const navItems = [
  { section: 'QR', path: '/onboard', label: 'Device QR Link', icon: QrCode, isHighlight: true },
  { section: 'AI', path: '/setup/auto', label: 'Auto Mode (AI Rx)', icon: Sparkles, isHighlight: true },
  { section: '01', path: '/dashboard', label: 'Start / Overview', icon: LayoutDashboard },
  { section: '02', path: '/medicines', label: 'Choose Medicine', icon: Pill },
  { section: '03', path: '/inventory', label: 'Load Inventory', icon: Package },
  { section: '04', path: '/schedule', label: 'Set Schedule', icon: Calendar },
  { section: '05', path: '/simulator', label: 'Run Simulation', icon: Cpu },
  { section: '06', path: '/sensors', label: 'Monitor Sensors', icon: Radio },
  { section: '07', path: '/events', label: 'Review Events', icon: List },
  { section: '08', path: '/analytics', label: 'View Results', icon: BarChart3 },
  { section: '09', path: '/mechanism', label: 'Mechanism Detail', icon: Wrench },
  { section: '10', path: '/settings', label: 'System Settings', icon: Settings },
];

export function Sidebar() {
  return (
    <aside className="w-16 lg:w-64 flex flex-col bg-white border-r border-slate-200 shrink-0 select-none z-10 shadow-sm">
      {/* Operator sequence header */}
      <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-sky-100 text-sky-700 flex items-center justify-center font-bold shrink-0">
          <ClipboardList size={16} strokeWidth={2} />
        </div>
        <div className="hidden lg:block">
          <div className="text-xs font-display font-black uppercase tracking-wider text-slate-900">
            OPERATOR PIPELINE
          </div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-sky-700 font-semibold">
            ONBOARD → AI RX → DISPENSE
          </div>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
        {navItems.map(({ section, path, label, icon: Icon, isHighlight }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `group flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-mono uppercase tracking-wider transition-all duration-150 ${
                isActive
                  ? 'bg-sky-50 border-l-4 border-sky-600 text-sky-800 font-bold shadow-sm'
                  : isHighlight
                  ? 'bg-slate-50 text-sky-800 hover:bg-sky-50 hover:text-sky-900 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`text-[10px] font-bold shrink-0 ${
                      isActive
                        ? 'text-sky-700'
                        : isHighlight
                        ? 'text-sky-600'
                        : 'text-slate-400 group-hover:text-slate-600'
                    }`}
                  >
                    {section}.
                  </span>
                  <Icon
                    size={16}
                    strokeWidth={isActive ? 2 : 1.5}
                    className={`shrink-0 ${
                      isActive
                        ? 'text-sky-600'
                        : isHighlight
                        ? 'text-sky-600'
                        : 'text-slate-500 group-hover:text-slate-800'
                    }`}
                  />
                  <span className="hidden lg:inline font-sans font-medium tracking-normal text-sm text-slate-800 group-hover:text-slate-900 truncate">
                    {label}
                  </span>
                </div>
                {isActive && (
                  <ChevronRight size={14} className="hidden lg:inline text-sky-600" />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer guide & Landing page link */}
      <div className="p-3 border-t border-slate-200 bg-slate-50/70 space-y-2">
        <NavLink
          to="/"
          className="flex items-center justify-center lg:justify-start gap-2 p-2 rounded-lg border border-sky-200 bg-sky-50 hover:bg-sky-100 text-sky-800 transition-all text-[10px] font-mono uppercase tracking-wider font-bold shadow-sm"
          title="Return to Public Overview"
        >
          <Home size={13} strokeWidth={2} className="text-sky-600" />
          <span className="hidden lg:inline">PUBLIC FRONT PAGE</span>
        </NavLink>
        <div className="hidden lg:block text-[9px] font-mono text-slate-500 uppercase tracking-wider leading-relaxed">
          <span className="text-slate-800 font-bold">DIGITAL TWIN V2.0</span>
          <br />
          Hardware QR • AI Rx • 10-Slot Rotor
        </div>
      </div>
    </aside>
  );
}
