import { useSimulationStore } from '../../stores/simulationStore';
import { useRTC } from '../../hooks/useRTC';
import { Radio, ShieldAlert, SlidersVertical } from 'lucide-react';

const STATE_BADGES: Record<string, { label: string; isAlert: boolean }> = {
  READY: { label: 'STANDBY / READY', isAlert: false },
  ROTATING: { label: 'CAROUSEL ROTATING', isAlert: false },
  DISPENSING: { label: 'DISPENSING DOSE', isAlert: false },
  POSITIONING: { label: 'POSITIONING ROTOR', isAlert: false },
  VERIFYING: { label: 'SENSOR VERIFY', isAlert: false },
  RETURNING_HOME: { label: 'RETURNING HOME', isAlert: false },
  WAITING: { label: 'AWAITING SCHEDULE', isAlert: false },
  LOW_STOCK: { label: 'LOW STOCK WARNING', isAlert: true },
  ERROR: { label: 'CRITICAL ERROR', isAlert: true },
  JAM: { label: 'CAROUSEL JAM', isAlert: true },
  EMERGENCY_STOP: { label: 'EMERGENCY HALT', isAlert: true },
  INITIALIZING: { label: 'CALIBRATING', isAlert: false },
  MAINTENANCE: { label: 'SERVICE AUDIT', isAlert: true },
};

export function Header() {
  const systemState = useSimulationStore((s) => s.systemState);
  const isRunning = useSimulationStore((s) => s.isRunning);
  const showTelemetryLedger = useSimulationStore((s) => s.showTelemetryLedger);
  const toggleTelemetryLedger = useSimulationStore((s) => s.toggleTelemetryLedger);
  const { formattedTime, formattedDate, simulationSpeed } = useRTC();

  const stateInfo = STATE_BADGES[systemState] ?? { label: systemState.replace('_', ' '), isAlert: false };

  return (
    <header className="bg-[#F9F9F7] text-[#111111] border-b-2 border-[#111111] shrink-0 select-none">
      {/* Top Banner Masthead */}
      <div className="px-4 lg:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 border-b border-[#111111]">
        {/* Left: Publication Masthead Title */}
        <div className="flex items-center gap-3">
          <div>
            <div className="flex items-baseline gap-2.5">
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-serif font-black tracking-tight leading-none text-[#111111]">
                THE AUTOMATED DISPATCH
              </h1>
              <span className="hidden sm:inline-block font-mono text-[9px] tracking-widest uppercase border border-[#111111] px-1.5 py-0.5 bg-white">
                MED-TECH REGISTRY
              </span>
            </div>
            <p className="font-serif italic text-[11px] text-[#525252] mt-0.5 tracking-wide hidden md:block">
              "All the Telemetry Fit to Print" — Virtual Prototype & Continuous Control Chronicle
            </p>
          </div>
        </div>

        {/* Right: Controls, Status & Ledger Toggle */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Simulation Rate Control */}
          <div className="flex items-center border border-[#111111] bg-white text-xs font-mono">
            <span className="px-2 py-1 text-[10px] font-bold tracking-wider uppercase border-r border-[#111111] text-[#737373] bg-[#F5F5F5]">
              RATE
            </span>
            {[1, 10, 60, 600].map((speed) => (
              <button
                key={speed}
                type="button"
                onClick={() => useSimulationStore.getState().updateSettings({ simulationSpeed: speed })}
                className={`px-2.5 py-1 text-xs font-mono font-bold transition-colors border-r border-[#111111] last:border-r-0 ${
                  simulationSpeed === speed
                    ? 'bg-[#111111] text-[#F9F9F7]'
                    : 'text-[#111111] hover:bg-[#E5E5E0]'
                }`}
                title={`Run simulation at ${speed}× speed`}
              >
                {speed}×
              </button>
            ))}
          </div>

          {/* Engine Status Stamp */}
          <div className="flex items-center border border-[#111111] px-2.5 py-1 bg-white text-xs font-mono">
            {isRunning ? (
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 bg-[#CC0000] animate-pulse inline-block" />
                <span className="font-bold tracking-wider text-[#111111] uppercase text-[11px]">
                  ACTIVE
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 bg-[#737373] inline-block" />
                <span className="font-bold tracking-wider text-[#737373] uppercase text-[11px]">
                  PAUSED
                </span>
              </div>
            )}
          </div>

          {/* Telemetry Ledger Slide-Over Toggle */}
          <button
            type="button"
            onClick={toggleTelemetryLedger}
            className={`px-3 py-1 border text-xs font-mono font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 ${
              showTelemetryLedger
                ? 'bg-[#111111] text-[#F9F9F7] border-[#111111]'
                : 'bg-white text-[#111111] border-[#111111] hover:bg-[#111111] hover:text-[#F9F9F7]'
            }`}
            title="Toggle Right Telemetry Ledger Panel"
          >
            <SlidersVertical size={12} />
            <span>LEDGER</span>
            <span className={`w-1.5 h-1.5 inline-block ml-0.5 ${showTelemetryLedger ? 'bg-white' : 'bg-[#CC0000]'}`} />
          </button>
        </div>
      </div>

      {/* Broadsheet Edition Subheader Bar (Double Rule) */}
      <div className="px-4 lg:px-6 py-1 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono uppercase tracking-widest bg-[#F5F5F5] border-b border-[#111111]">
        <div className="flex items-center gap-3 text-[#525252]">
          <span className="font-bold text-[#111111]">VOL. IV • ISSUE 128</span>
          <span className="hidden sm:inline">•</span>
          <span className="hidden sm:inline">10-SLOT ROTARY FEEDER CHRONICLE</span>
          <span>•</span>
          <span className="text-[#111111] font-bold">{formattedDate}</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-[#111111]">
            <Radio size={12} className="text-[#CC0000]" />
            <span className="font-mono font-bold text-xs tracking-normal">{formattedTime}</span>
          </div>

          <div
            className={`px-2 py-0.5 border text-[10px] font-mono font-bold uppercase tracking-wider flex items-center gap-1 ${
              stateInfo.isAlert
                ? 'bg-[#CC0000] text-white border-[#CC0000]'
                : 'bg-white text-[#111111] border-[#111111]'
            }`}
          >
            {stateInfo.isAlert && <ShieldAlert size={11} />}
            <span>{stateInfo.label}</span>
          </div>
        </div>
      </div>
    </header>
  );
}

