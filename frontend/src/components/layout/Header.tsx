import { useSimulationStore } from '../../stores/simulationStore';
import { useRTC } from '../../hooks/useRTC';
import { Radio, ShieldAlert, SlidersVertical, Smartphone, X, LogOut, UserCheck, Activity, Cpu } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import QRCode from 'qrcode';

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
  const { user, logout } = useAuthStore();
  const [showMobileAccess, setShowMobileAccess] = useState(false);
  const [qrCode, setQrCode] = useState('');
  const [mobileUrl, setMobileUrl] = useState('');
  const systemState = useSimulationStore((s) => s.systemState);
  const isRunning = useSimulationStore((s) => s.isRunning);
  const showTelemetryLedger = useSimulationStore((s) => s.showTelemetryLedger);
  const toggleTelemetryLedger = useSimulationStore((s) => s.toggleTelemetryLedger);
  const { formattedTime, formattedDate, simulationSpeed } = useRTC();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const stateInfo = STATE_BADGES[systemState] ?? {
    label: systemState.replace('_', ' '),
    isAlert: false,
    color: 'text-sky-800 border-sky-200 bg-sky-50',
  };

  useEffect(() => {
    if (!showMobileAccess) return;
    const loadAccess = async () => {
      const apiUrl = (import.meta as ImportMeta & { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL ?? `http://${window.location.hostname}:3001`;
      const response = await fetch(`${apiUrl}/api/mobile/access`);
      const data = await response.json() as { address?: string | null };
      const host = data.address ?? window.location.hostname;
      const url = `${window.location.protocol}//${host}:${window.location.port || '5173'}/simulator/mobile`;
      setMobileUrl(url);
      setQrCode(await QRCode.toDataURL(url, { margin: 1, width: 220 }));
    };
    void loadAccess();
  }, [showMobileAccess]);

  return (
    <header className="bg-white text-slate-900 border-b border-slate-200 shadow-sm shrink-0 select-none">
      {/* Top Command Masthead */}
      <div className="px-5 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-4 border-b border-slate-100">
        {/* Left: Brand & Telemetry Ident */}
        <div className="flex items-center gap-3.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-600 to-cyan-600 flex items-center justify-center text-white font-bold shadow-sm">
            <Cpu size={19} />
          </div>
          <div>
            <div className="flex items-baseline gap-2.5">
              <h1 className="text-xl sm:text-2xl font-display font-black tracking-tight leading-none text-slate-900">
                SMART TABLET FEEDER
              </h1>
              <span className="hidden sm:inline-block font-mono text-[9px] tracking-widest uppercase border border-sky-200 rounded-full px-2 py-0.5 bg-sky-50 text-sky-800 font-bold">
                CLINICAL TWIN
              </span>
            </div>
            <p className="font-mono text-xs text-slate-500 mt-0.5 tracking-wide hidden md:block">
              Precision 10-Slot Stepper Kinematics & Continuous Telemetry
            </p>
          </div>
        </div>

        {/* Right: Controls, Status & Ledger Toggle */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Mobile Access Button */}
          <button
            type="button"
            onClick={() => setShowMobileAccess(true)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-mono font-bold uppercase tracking-wider text-slate-700 hover:border-sky-500 hover:text-sky-700 transition-all flex items-center gap-1.5 shadow-sm"
          >
            <Smartphone size={13} className="text-sky-600" />
            <span className="hidden sm:inline">REMOTE LINK</span>
          </button>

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
                <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
                <span className="font-bold tracking-widest text-amber-700 uppercase text-[10px]">
                  PAUSED
                </span>
              </div>
            )}
          </div>

          {/* Telemetry Ledger Slide-Over Toggle */}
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

          {/* Authenticated Operator Badge & Logout */}
          {user && (
            <div className="flex items-center rounded-lg border border-slate-200 bg-white text-xs font-mono overflow-hidden shadow-sm">
              <div className="px-2.5 py-1 flex items-center gap-1.5 border-r border-slate-200 bg-slate-50 text-slate-800">
                <UserCheck size={12} className="text-sky-600" />
                <span className="font-bold text-[10px] tracking-wider uppercase max-w-[120px] truncate" title={`${user.name} (${user.role})`}>
                  {user.name.split(' ')[0]}
                </span>
                <span className="bg-sky-100 text-sky-800 border border-sky-200 text-[8px] font-mono px-1 py-0.2 rounded font-black">
                  ALL-ACCESS
                </span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition-colors flex items-center gap-1"
                title="Log out and return to landing page"
              >
                <LogOut size={11} />
                <span className="hidden sm:inline">EXIT</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Access Modal */}
      {showMobileAccess && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 w-full max-w-sm text-slate-900 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <div className="font-mono text-[9px] font-bold tracking-widest uppercase text-sky-700">
                  OPERATOR WIRELESS BRIDGE
                </div>
                <h2 className="font-display font-black text-2xl uppercase tracking-tight text-slate-900">Mobile Terminal</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowMobileAccess(false)}
                aria-label="Close mobile access"
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-900 transition-colors"
              >
                <X size={18} />
              </button>
            </div>
            <p className="font-sans text-xs mt-3 text-slate-600 leading-relaxed">
              Scan this QR code from any smartphone on your local Wi-Fi to steer kinematics and trigger doses remotely.
            </p>
            <div className="flex justify-center py-5">
              {qrCode ? (
                <div className="p-3 bg-white rounded-xl shadow-md border border-slate-200">
                  <img src={qrCode} alt="QR code for mobile control" className="w-48 h-48" />
                </div>
              ) : (
                <span className="font-mono text-xs text-sky-600">GENERATING QR CODE...</span>
              )}
            </div>
            <div className="font-mono text-[10px] break-all bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-sky-800 text-center font-bold">
              {mobileUrl || 'Resolving local IP address...'}
            </div>
          </div>
        </div>
      )}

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
