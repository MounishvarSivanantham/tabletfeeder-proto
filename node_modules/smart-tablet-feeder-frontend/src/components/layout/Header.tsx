import { useSimulationStore } from '../../stores/simulationStore';
import { useDeviceAuthStore } from '../../stores/deviceAuthStore';
import { useRTC } from '../../hooks/useRTC';
import { useNavigate } from 'react-router-dom';
import { MediRotaryLogo } from '../common/MediRotaryLogo';
import {
  Radio,
  ShieldAlert,
  SlidersVertical,
  Activity,
  QrCode,
  Sparkles,
  UserCheck,
} from 'lucide-react';

const STATE_BADGES: Record<string, { label: string; isAlert: boolean; color: string }> = {
  READY: { label: 'STANDBY // READY', isAlert: false, color: 'text-emerald-800 border-emerald-200 bg-emerald-50' },
  ROTATING: { label: 'CAROUSEL ROTATING', isAlert: false, color: 'text-sky-800 border-sky-200 bg-sky-50' },
  DISPENSING: { label: 'DISPENSING DOSE', isAlert: false, color: 'text-cyan-800 border-cyan-200 bg-cyan-50' },
  POSITIONING: { label: 'POSITIONING ROTOR', isAlert: false, color: 'text-indigo-800 border-indigo-200 bg-indigo-50' },
  VERIFYING: { label: 'OPTICAL VERIFY', isAlert: false, color: 'text-sky-800 border-sky-200 bg-sky-50' },
  RETURNING_HOME: { label: 'RETURNING HOME', isAlert: false, color: 'text-slate-800 border-slate-200 bg-slate-100' },
  WAITING: { label: 'AWAITING SCHEDULE', isAlert: false, color: 'text-slate-700 border-slate-200 bg-slate-50' },
  LOW_STOCK: { label: 'LOW STOCK WARNING', isAlert: true, color: 'text-amber-800 border-amber-200 bg-amber-50' },
  ERROR: { label: 'CRITICAL FAULT', isAlert: true, color: 'text-rose-800 border-rose-200 bg-rose-50' },
  JAM: { label: 'CAROUSEL JAM', isAlert: true, color: 'text-rose-800 border-rose-200 bg-rose-50' },
  EMERGENCY_STOP: { label: 'EMERGENCY HALT', isAlert: true, color: 'text-red-800 border-red-200 bg-red-50 font-black' },
  INITIALIZING: { label: 'CALIBRATING', isAlert: false, color: 'text-sky-800 border-sky-200 bg-sky-50' },
  MAINTENANCE: { label: 'SERVICE AUDIT', isAlert: true, color: 'text-amber-800 border-amber-200 bg-amber-50' },
};

export function Header() {
  const navigate = useNavigate();
  const { pairedDevice, user } = useDeviceAuthStore();
  const systemState = useSimulationStore((s) => s.systemState);
  const isRunning = useSimulationStore((s) => s.isRunning);
  const showTelemetryLedger = useSimulationStore((s) => s.showTelemetryLedger);
  const toggleTelemetryLedger = useSimulationStore((s) => s.toggleTelemetryLedger);
  const { formattedTime, formattedDate, simulationSpeed } = useRTC();

  const stateInfo = STATE_BADGES[systemState] ?? {
    label: systemState.replace('_', ' '),
    isAlert: false,
    color: 'text-sky-800 border-sky-200 bg-sky-50',
  };

  return (
    <header className="bg-white text-slate-900 border-b border-slate-200 shadow-sm shrink-0 select-none">
      {/* Top Command Masthead */}
      <div className="px-5 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-4 border-b border-slate-100">
        {/* Left: Brand & Telemetry Ident */}
        <div className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-3 text-left focus:outline-none rounded-lg"
          >
            <MediRotaryLogo size={32} showWordmark={true} variant="brand" />
          </button>
          <span className="hidden sm:inline-block font-mono text-[9px] tracking-widest uppercase border border-teal-200 rounded-full px-2 py-0.5 bg-teal-50 text-teal-800 font-bold">
            DIGITAL TWIN
          </span>
        </div>

        {/* Right: Device Badge, Auto Scan Shortcut, Rate & Ledger */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Paired Device Badge */}
          <button
            type="button"
            onClick={() => navigate('/onboard')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-mono font-bold text-slate-700 transition-all shadow-sm"
            title="Hardware Device Linked 1-to-1. Click to configure or pair another device."
          >
            <QrCode size={13} className="text-sky-600" />
            <span className="hidden sm:inline">DEVICE:</span>
            <span className="text-sky-800 font-black">{pairedDevice?.deviceUid || 'UNPAIRED'}</span>
          </button>

          {/* Quick Auto Mode Prescription Scanner Trigger */}
          <button
            type="button"
            onClick={() => navigate('/setup/auto')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-sky-200 bg-sky-50 hover:bg-sky-100 text-xs font-mono font-bold uppercase tracking-wider text-sky-800 transition-all shadow-sm"
            title="Scan Doctor Prescription with AI Vision"
          >
            <Sparkles size={13} className="text-sky-600" />
            <span className="hidden sm:inline">AI RX SCAN</span>
          </button>

          {/* Logged in User Indicator */}
          {user && (
            <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-mono text-slate-700">
              <UserCheck size={13} className="text-emerald-600" />
              <span className="font-bold text-[10px] truncate max-w-[100px]" title={user.fullName}>
                {user.fullName.split(' ')[0]}
              </span>
            </div>
          )}

          {/* Simulation Rate Control */}
          <div className="flex items-center rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs font-mono">
            <span className="px-2 py-1 text-[9px] font-bold tracking-wider uppercase text-slate-500">
              RATE
            </span>
            {[1, 10, 60, 600].map((speed) => (
              <button
                key={speed}
                type="button"
                onClick={() => useSimulationStore.getState().updateSettings({ simulationSpeed: speed })}
                className={`px-2.5 py-1 text-xs font-mono font-bold rounded-md transition-all ${
                  simulationSpeed === speed
                    ? 'bg-sky-600 text-white shadow-sm font-black'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/80'
                }`}
                title={`Run simulation at ${speed}× speed`}
              >
                {speed}×
              </button>
            ))}
          </div>

          {/* Engine Status Stamp */}
          <div className="flex items-center rounded-lg border border-slate-200 px-3 py-1.5 bg-white text-xs font-mono shadow-sm">
            {isRunning ? (
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse inline-block" />
                <span className="font-bold tracking-widest text-emerald-700 uppercase text-[10px]">
                  ACTIVE
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-slate-400 inline-block" />
                <span className="font-bold tracking-widest text-slate-500 uppercase text-[10px]">
                  IDLE
                </span>
              </div>
            )}
          </div>

          {/* Toggle Live Telemetry Ledger */}
          <button
            type="button"
            onClick={toggleTelemetryLedger}
            className={`px-3 py-1.5 rounded-lg border text-xs font-mono font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 shadow-sm ${
              showTelemetryLedger
                ? 'border-sky-500 bg-sky-50 text-sky-800'
                : 'border-slate-300 bg-white text-slate-700 hover:border-sky-500 hover:text-sky-800'
            }`}
            title="Toggle Right Telemetry Ledger Panel"
          >
            <SlidersVertical size={13} className="text-sky-600" />
            <span className="hidden sm:inline">LEDGER</span>
            <span className={`w-1.5 h-1.5 rounded-full ${showTelemetryLedger ? 'bg-sky-600' : 'bg-slate-400'}`} />
          </button>
        </div>
      </div>

      {/* Subheader Telemetry Strip in Light Styling */}
      <div className="px-5 lg:px-8 py-1.5 flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono uppercase tracking-widest bg-slate-50/80 border-b border-slate-200">
        <div className="flex items-center gap-3 text-slate-500">
          <span className="font-bold text-sky-800 flex items-center gap-1.5">
            <Activity size={12} className="text-sky-600" />
            VIRTUAL TWIN KINEMATICS
          </span>
          <span className="hidden sm:inline text-slate-300">|</span>
          <span className="hidden sm:inline">10-SLOT ROTARY FEEDER</span>
          <span className="text-slate-300">|</span>
          <span className="text-slate-700 font-bold">{formattedDate}</span>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-slate-900">
            <Radio size={12} className="text-sky-600 animate-pulse" />
            <span className="font-mono font-bold text-xs tracking-normal">{formattedTime}</span>
          </div>

          <div
            className={`px-3 py-0.5 rounded-full border text-[10px] font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 ${stateInfo.color}`}
          >
            {stateInfo.isAlert && <ShieldAlert size={12} />}
            <span>[{stateInfo.label}]</span>
          </div>
        </div>
      </div>
    </header>
  );
}
