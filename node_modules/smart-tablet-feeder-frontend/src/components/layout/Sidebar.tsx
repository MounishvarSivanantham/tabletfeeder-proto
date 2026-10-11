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
} from 'lucide-react';

const navItems = [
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
    <aside className="w-16 lg:w-60 flex flex-col bg-[#F9F9F7] border-r border-[#111111] shrink-0 select-none">
      {/* Operator sequence header */}
      <div className="p-4 border-b border-[#111111] bg-white flex items-center gap-3">
        <div className="w-8 h-8 border border-[#111111] flex items-center justify-center bg-[#111111] text-[#F9F9F7] shrink-0">
          <ClipboardList size={16} />
        </div>
        <div className="hidden lg:block">
          <div className="text-xs font-serif font-black uppercase tracking-widest text-[#111111]">
            OPERATOR FLOW
          </div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-[#737373]">
            Follow in order
          </div>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
        {navItems.map(({ section, path, label, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `group flex items-center gap-3 px-3 py-2.5 text-xs font-mono uppercase tracking-wider border transition-all duration-150 ${
                isActive
                  ? 'bg-[#111111] text-[#F9F9F7] border-[#111111]'
                  : 'bg-transparent text-[#111111] border-transparent hover:bg-white hover:border-[#111111] hover:text-[#111111]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={`text-[10px] font-bold shrink-0 ${
                    isActive ? 'text-[#CC0000]' : 'text-[#737373] group-hover:text-[#CC0000]'
                  }`}
                >
                  {section}.
                </span>
                <Icon size={16} className="shrink-0" />
                <span className="hidden lg:inline font-sans font-semibold tracking-normal text-sm">
                  {label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer guide */}
      <div className="p-3 border-t border-[#111111] bg-[#F5F5F5]">
        <div className="hidden lg:block text-[10px] font-mono text-[#737373] uppercase tracking-wider leading-relaxed">
          <span className="text-[#111111] font-bold">RUN ORDER 1.0</span>
          <br />
          Setup → Run → Review
        </div>
        <div className="lg:hidden text-center text-[10px] font-mono font-bold text-[#111111]">
          v1.0
        </div>
      </div>
    </aside>
  );
}
