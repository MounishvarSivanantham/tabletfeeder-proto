import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { StatusPanel } from './StatusPanel';
import { useSimulationStore } from '../../stores/simulationStore';
import { Activity, Radio } from 'lucide-react';

export function AppLayout() {
  const showTelemetryLedger = useSimulationStore((s) => s.showTelemetryLedger);

  return (
    <div className="h-screen w-screen bg-slate-50 text-slate-900 overflow-hidden flex flex-col font-sans select-text relative">
      {/* Subtle clinical light background pattern */}
      <div className="pointer-events-none absolute inset-0 pattern-dots-subtle opacity-40 z-0" />

      {/* Top Clinical Command Masthead */}
      <div className="relative z-20">
        <Header />
      </div>

      {/* Main Clinical Console Grid */}
      <div className="flex flex-1 min-h-0 relative z-10">
        {/* Left Column: Clinical Navigation */}
        <Sidebar />

        {/* Center Telemetry & Controls Canvas */}
        <main className="flex-1 overflow-y-auto bg-slate-50/70 p-5 lg:p-7 relative">
          <Outlet />
        </main>

        {/* Right Column: Live Telemetry Ledger */}
        {showTelemetryLedger && <StatusPanel />}
      </div>

      {/* Ticker Bottom Bar in Light Clinical Theme */}
      <footer className="h-8 bg-white border-t border-slate-200 px-4 lg:px-6 flex items-center justify-between text-[11px] font-mono tracking-widest uppercase shrink-0 select-none z-20 shadow-sm text-slate-600">
        <div className="flex items-center gap-3">
          <span className="bg-sky-50 text-sky-800 border border-sky-200 px-2 py-0.5 rounded-sm font-mono font-bold text-[9px] tracking-widest flex items-center gap-1">
            <Radio size={10} className="text-sky-600 animate-pulse" />
            TELEMETRY LINK
          </span>
          <span className="text-slate-600 truncate max-w-xl flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping inline-block" />
            REAL-TIME MOTOR SYNC ACTIVE • 10 RADIAL CHAMBERS ONLINE • STEPPER CLOSED-LOOP HOMED • ZERO JAM DETECTED
          </span>
        </div>
        <div className="hidden sm:flex items-center gap-4 text-slate-500">
          <span className="flex items-center gap-1.5">
            <Activity size={12} className="text-sky-600" />
            VIRTUAL TWIN KINEMATICS 2.0
          </span>
          <span className="text-sky-700 font-bold">120MM ROTOR</span>
        </div>
      </footer>
    </div>
  );
}
