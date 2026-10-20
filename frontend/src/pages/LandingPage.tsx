import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { AuthModal } from '../components/auth/AuthModal';
import {
  Cpu,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  RotateCw,
  LogOut,
  LayoutDashboard,
  Radio,
  ShieldCheck,
} from 'lucide-react';

export function LandingPage() {
  const navigate = useNavigate();
  const { isAuthenticated, user, openAuthModal, logout, loginAsDemo } = useAuthStore();
  const [selectedSlot, setSelectedSlot] = useState(1);

  // Slot telemetry data for interactive carousel inspector
  const slotsData = [
    { id: 1, medicine: 'Medicine Alpha (500mg)', type: 'Round Tablet', color: '#10B981', count: 8, max: 10, status: 'NORMAL', angle: 0 },
    { id: 2, medicine: 'Medicine Beta (250mg)', type: 'Oval Caplet', color: '#0284C7', count: 6, max: 10, status: 'NORMAL', angle: 36 },
    { id: 3, medicine: 'Medicine Gamma (100mg)', type: 'Round Tablet', color: '#DB2777', count: 10, max: 10, status: 'FULL', angle: 72 },
    { id: 4, medicine: 'Medicine Alpha (500mg)', type: 'Round Tablet', color: '#10B981', count: 7, max: 10, status: 'NORMAL', angle: 108 },
    { id: 5, medicine: 'Unassigned Chamber', type: 'Empty', color: '#94A3B8', count: 0, max: 10, status: 'EMPTY', angle: 144 },
    { id: 6, medicine: 'Medicine Beta (250mg)', type: 'Oval Caplet', color: '#0284C7', count: 5, max: 10, status: 'NORMAL', angle: 180 },
    { id: 7, medicine: 'Medicine Gamma (100mg)', type: 'Round Tablet', color: '#DB2777', count: 9, max: 10, status: 'NORMAL', angle: 216 },
    { id: 8, medicine: 'Medicine Alpha (500mg)', type: 'Round Tablet', color: '#10B981', count: 4, max: 10, status: 'NORMAL', angle: 252 },
    { id: 9, medicine: 'Medicine Beta (250mg)', type: 'Oval Caplet', color: '#0284C7', count: 10, max: 10, status: 'FULL', angle: 288 },
    { id: 10, medicine: 'Medicine Gamma (100mg)', type: 'Round Tablet', color: '#DB2777', count: 3, max: 10, status: 'LOW_STOCK', angle: 324 },
  ];

  const currentSlot = slotsData.find((s) => s.id === selectedSlot) ?? slotsData[0];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-sky-500 selection:text-white flex flex-col justify-between relative overflow-hidden">
      {/* Subtle clinical background pattern */}
      <div className="pointer-events-none absolute inset-0 pattern-dots-subtle opacity-60 z-0" />
      <div className="pointer-events-none absolute -top-40 right-10 w-96 h-96 bg-sky-200/40 rounded-full blur-3xl z-0" />
      <div className="pointer-events-none absolute -bottom-40 left-10 w-96 h-96 bg-cyan-100/50 rounded-full blur-3xl z-0" />

      {/* Auth Modal (Pop-up on Login / Sign up) */}
      <AuthModal />

      {/* TOP CLINICAL NAVIGATION */}
      <header className="border-b border-slate-200 bg-white/90 backdrop-blur-md sticky top-0 z-20 select-none shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
          {/* Logo / Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-600 to-cyan-600 text-white flex items-center justify-center font-display font-black text-xl shadow-md">
              <Cpu size={22} className="text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-black text-xl sm:text-2xl tracking-tight leading-none text-slate-900">
                  SMART TABLET FEEDER
                </span>
                <span className="font-mono text-[9px] bg-sky-50 text-sky-700 border border-sky-200 rounded-full px-2.5 py-0.5 uppercase tracking-wider font-bold hidden sm:inline-block">
                  VIRTUAL TWIN
                </span>
              </div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500 mt-0.5">
                PRECISION ROTARY DISPENSER & MECHATRONIC SIMULATOR
              </p>
            </div>
          </div>

          {/* Authentication Actions */}
          <div className="flex items-center gap-2.5">
            {isAuthenticated && user ? (
              <div className="flex items-center gap-2">
                <div className="hidden md:flex flex-col text-right">
                  <span className="font-mono text-xs font-black uppercase text-slate-900 leading-tight">
                    {user.name}
                  </span>
                  <span className="font-mono text-[9px] text-slate-500 uppercase tracking-wider">
                    {user.role} • <span className="text-sky-700 font-bold">ALL-ACCESS</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="btn-primary text-xs font-mono uppercase tracking-wider py-2 px-4 rounded-lg flex items-center gap-2"
                >
                  <LayoutDashboard size={14} />
                  <span>OPEN DASHBOARD</span>
                  <ArrowRight size={14} />
                </button>
                <button
                  type="button"
                  onClick={logout}
                  title="Log out of session"
                  className="p-2 rounded-lg border border-slate-200 hover:border-rose-400 hover:text-rose-600 hover:bg-rose-50 text-slate-500 transition-colors"
                  aria-label="Logout"
                >
                  <LogOut size={14} />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => loginAsDemo('engineer').then(() => navigate('/dashboard'))}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-sky-200 bg-sky-50 text-xs font-mono font-bold uppercase tracking-wider text-sky-700 hover:bg-sky-100 hover:border-sky-300 transition-all shadow-sm"
                  title="Instant 1-Click Access as Lead Mechatronics Engineer"
                >
                  <Sparkles size={13} className="text-sky-600" />
                  <span>1-CLICK DEMO</span>
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal('login')}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-mono font-bold uppercase tracking-wider text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-colors bg-white shadow-sm"
                >
                  <span>LOG IN</span>
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal('signup')}
                  className="btn-primary text-xs font-mono uppercase tracking-wider py-2 px-4 rounded-lg flex items-center gap-2"
                >
                  <span>SIGN UP / ACCESS</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* HERO SECTION ONLY */}
      <main className="flex-1 flex items-center relative z-10 py-8 lg:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Column: Clinical Title, Value Prop & Actions */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 border border-sky-200 rounded-full px-3.5 py-1.5 bg-sky-50 text-sky-800 font-mono text-[11px] font-bold uppercase tracking-widest shadow-sm">
                <Radio size={13} className="text-sky-600 animate-pulse" />
                <span>BIOMEDICAL KINEMATICS // CLINICAL PROTOTYPE</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-black tracking-tight leading-[1.08] text-slate-900">
                Autonomous Rotary Tablet Feeder & Mechatronic Twin
              </h1>

              <p className="font-sans text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                A high-fidelity virtual prototype modeling 10-slot radial carousel mechanics, sub-degree stepper positioning, closed-loop optical drop sensing, and automated pharmacological dosage scheduling.
              </p>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    if (isAuthenticated) {
                      navigate('/dashboard');
                    } else {
                      openAuthModal('login');
                    }
                  }}
                  className="btn-primary text-sm font-mono tracking-widest py-3.5 px-6 rounded-xl flex items-center gap-2.5 shadow-md hover:shadow-lg transition-all"
                >
                  <span>ENTER ALL-ACCESS DASHBOARD</span>
                  <ArrowRight size={16} />
                </button>

                <button
                  type="button"
                  onClick={() => openAuthModal('signup')}
                  className="btn-secondary text-sm font-mono tracking-widest py-3.5 px-6 rounded-xl flex items-center gap-2 shadow-sm"
                >
                  <span>REQUEST OPERATOR ID</span>
                </button>

                <button
                  type="button"
                  onClick={() => loginAsDemo('pharmacist').then(() => navigate('/dashboard'))}
                  className="px-4 py-3.5 rounded-xl border border-sky-200 bg-sky-50 hover:bg-sky-100 text-sky-800 font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all shadow-sm"
                >
                  <Sparkles size={14} className="text-sky-600" />
                  <span>DEMO AS PHARMACIST</span>
                </button>
              </div>

              {/* Status Ticker Row in Clean Light Styling */}
              <div className="pt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-slate-200">
                <div className="p-3.5 rounded-xl border border-slate-200 bg-white shadow-sm">
                  <div className="font-mono text-[9px] uppercase tracking-wider text-slate-500 font-semibold">SLOT CAPACITY</div>
                  <div className="font-mono text-xl font-black text-slate-900">10 SLOTS</div>
                  <div className="font-mono text-[9px] text-slate-500">100 TABLETS MAX</div>
                </div>
                <div className="p-3.5 rounded-xl border border-slate-200 bg-white shadow-sm">
                  <div className="font-mono text-[9px] uppercase tracking-wider text-slate-500 font-semibold">STEPPER INDEX</div>
                  <div className="font-mono text-xl font-black text-sky-700">36.0°</div>
                  <div className="font-mono text-[9px] text-slate-500">SHORTEST PATH</div>
                </div>
                <div className="p-3.5 rounded-xl border border-slate-200 bg-white shadow-sm">
                  <div className="font-mono text-[9px] uppercase tracking-wider text-slate-500 font-semibold">DROP SENSOR</div>
                  <div className="font-mono text-xl font-black text-emerald-600">&lt;5MS</div>
                  <div className="font-mono text-[9px] text-slate-500">OPTICAL BEAM-BREAK</div>
                </div>
                <div className="p-3.5 rounded-xl border border-slate-200 bg-white shadow-sm">
                  <div className="font-mono text-[9px] uppercase tracking-wider text-slate-500 font-semibold">REMOTE LINK</div>
                  <div className="font-mono text-xl font-black text-cyan-700">WEBSOCKET</div>
                  <div className="font-mono text-[9px] text-slate-500">MOBILE QR SYNC</div>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive 10-Chamber Carousel Inspector Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl relative">
                {/* Header Strip of the Card */}
                <div className="border-b border-slate-100 pb-3 mb-4 flex items-center justify-between">
                  <div>
                    <span className="font-mono text-[9px] uppercase tracking-widest font-bold text-sky-700 block">
                      CAROUSEL MECHANISM INSPECTOR
                    </span>
                    <h3 className="font-display font-black text-xl uppercase text-slate-900">10-Chamber Rotary Disc</h3>
                  </div>
                  <span className="font-mono text-[10px] bg-sky-50 text-sky-800 border border-sky-200 rounded-full px-2.5 py-0.5 uppercase font-bold flex items-center gap-1.5 shadow-sm">
                    <RotateCw size={11} className="animate-spin text-sky-600" /> LIVE PREVIEW
                  </span>
                </div>

                {/* Interactive Radial Disc Representation */}
                <div className="relative aspect-square w-full max-w-[320px] mx-auto rounded-full border border-slate-200 bg-slate-50 flex items-center justify-center p-4 shadow-inner">
                  {/* Outer Disc Rim */}
                  <div className="relative w-full h-full rounded-full border-2 border-dashed border-slate-300 flex items-center justify-center">
                    {/* Center Stepper Hub */}
                    <div className="w-20 h-20 rounded-full border border-slate-200 bg-white text-slate-900 flex flex-col items-center justify-center text-center p-1 z-10 shadow-md">
                      <Cpu size={18} className="text-sky-600 mb-0.5" />
                      <span className="font-mono text-[8px] font-black uppercase tracking-wider text-slate-500">
                        STEPPER
                      </span>
                      <span className="font-mono text-[10px] text-slate-900 font-bold">
                        {currentSlot.angle}°
                      </span>
                    </div>

                    {/* 10 Circular Chambers */}
                    {slotsData.map((slot) => {
                      const rad = ((slot.angle - 90) * Math.PI) / 180;
                      const radius = 100;
                      const x = Math.cos(rad) * radius;
                      const y = Math.sin(rad) * radius;
                      const isSelected = slot.id === selectedSlot;

                      return (
                        <button
                          key={slot.id}
                          type="button"
                          onClick={() => setSelectedSlot(slot.id)}
                          style={{
                            transform: `translate(${x}px, ${y}px)`,
                          }}
                          className={`absolute w-9 h-9 rounded-full border flex flex-col items-center justify-center font-mono text-[10px] font-bold transition-all cursor-pointer ${
                            isSelected
                              ? 'border-sky-600 bg-sky-600 text-white scale-125 shadow-lg ring-4 ring-sky-100 z-20 font-black'
                              : 'border-slate-300 bg-white text-slate-800 hover:border-sky-400 hover:scale-105 shadow-sm'
                          }`}
                          title={`Slot ${slot.id}: ${slot.medicine}`}
                        >
                          <span>{slot.id}</span>
                          <span
                            className="w-1.5 h-1.5 rounded-full mt-0.5 shadow-sm"
                            style={{ backgroundColor: slot.color }}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Selected Slot Inspector Readout */}
                <div className="mt-5 border border-slate-200 rounded-xl p-4 bg-slate-50 space-y-2">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <span className="font-mono text-xs font-black uppercase text-slate-900">
                      SLOT {currentSlot.id} TELEMETRY
                    </span>
                    <span className="font-mono text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800 border border-sky-200">
                      INDEX: {currentSlot.angle}°
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                    <div>
                      <span className="text-[10px] text-slate-500 block uppercase font-medium">ASSIGNED DRUG</span>
                      <span className="font-bold text-slate-800 truncate block">{currentSlot.medicine}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block uppercase font-medium">INVENTORY LEVEL</span>
                      <span className="font-bold text-sky-700">{currentSlot.count} / {currentSlot.max} Units</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1 text-[11px] font-mono">
                    <span className="text-slate-500 uppercase font-medium">OPTICAL SENSOR STATUS:</span>
                    <span className="font-bold text-emerald-700 uppercase flex items-center gap-1.5">
                      <CheckCircle2 size={13} className="text-emerald-600" /> CLEAR / UNBLOCKED
                    </span>
                  </div>
                </div>

                <div className="mt-3 text-center">
                  <span className="font-mono text-[10px] uppercase text-slate-500 tracking-wider">
                    CLICK ANY RADIAL CHAMBER TO AUDIT ANGLE & STOCK
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* MINIMALIST CLINICAL FOOTER BAR */}
      <footer className="border-t border-slate-200 bg-white py-3.5 text-slate-600 font-mono text-[11px] select-none shadow-sm relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="font-bold text-slate-900 flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-sky-600" />
              SMART TABLET FEEDER PROTOTYPE
            </span>
            <span className="hidden sm:inline text-slate-300">|</span>
            <span className="hidden sm:inline">10-SLOT RADIAL CAROUSEL</span>
          </div>
          <div className="text-[10px] text-slate-500 uppercase flex items-center gap-3">
            <span>21 CFR PART 11 AUDIT LOG READY</span>
            <span>•</span>
            <span className="font-semibold text-sky-700">CLINICAL VIRTUAL TWIN 2.0</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
