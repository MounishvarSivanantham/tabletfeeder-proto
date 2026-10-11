import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { StatusPanel } from './StatusPanel';
import { useSimulationStore } from '../../stores/simulationStore';

export function AppLayout() {
  const showTelemetryLedger = useSimulationStore((s) => s.showTelemetryLedger);

  return (
    <div className="app-shell h-screen w-screen bg-[#F9F9F7] text-[#111111] overflow-hidden flex flex-col font-sans select-text newsprint-texture">
      {/* Top Broadsheet Masthead */}
      <Header />

      {/* Main Newspaper Column Grid */}
      <div className="flex flex-1 min-h-0 relative z-10">
        {/* Left Column: Department Index */}
        <Sidebar />

        {/* Center Editorial Flow */}
        <main className="flex-1 overflow-y-auto bg-[#F9F9F7] p-4 lg:p-5 relative">
          <Outlet />
        </main>

        {/* Right Column: Daily Telemetry Ledger (Slide-over / Docked) */}
        {showTelemetryLedger && <StatusPanel />}
      </div>

      {/* Ticker Bottom Bar */}
      <footer className="h-7 bg-[#111111] text-[#F9F9F7] border-t border-[#111111] px-4 flex items-center justify-between text-[11px] font-mono tracking-widest uppercase shrink-0 select-none z-20">
        <div className="flex items-center gap-3">
          <span className="bg-[#CC0000] text-white px-1.5 py-0.2 font-bold text-[9px]">
            DISPATCH CRAWL
          </span>
          <span className="text-[#A3A3A3] truncate max-w-xl">
            CONTINUOUS SIMULATION RUNNING • 10 RADIAL SLOTS SYNCHRONIZED • STEPPER POSITION HOMED • 0 JAM DETECTED
          </span>
        </div>
        <div className="hidden sm:flex items-center gap-4 text-[#A3A3A3]">
          <span>VER: 1.0.4-NP</span>
          <span>120MM PRINTED ASSEMBLY</span>
        </div>
      </footer>
    </div>
  );
}
