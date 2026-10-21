import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDeviceAuthStore } from '../stores/deviceAuthStore';
import {
  QrCode,
  KeyRound,
  ShieldCheck,
  Cpu,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  ScanLine,
  Sparkles,
  Lock,
  Mail,
  User,
  Phone,
  RefreshCw,
} from 'lucide-react';

export function OnboardingPage() {
  const navigate = useNavigate();
  const {
    pairedDevice,
    user,
    isAuthenticated,
    verifyDevice,
    register,
    login,
    forgotPassword,
    resetPassword,
    loading,
    error,
    clearError,
  } = useDeviceAuthStore();

  // Step 1 = Scan/Enter Device Code, Step 2 = Auth (Login/Register/Forgot), Step 3 = Mode Select
  const [activeStep, setActiveStep] = useState<1 | 2 | 3>(
    isAuthenticated ? 3 : pairedDevice ? 2 : 1
  );

  // Device Input State
  const [deviceUidInput, setDeviceUidInput] = useState('STF-8820-A1');
  const [scanMode, setScanMode] = useState<'qr' | 'manual'>('qr');
  const [scanning, setScanning] = useState(false);

  // Auth Form State
  const [authTab, setAuthTab] = useState<'register' | 'login' | 'forgot'>('register');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');

  // Forgot Password State
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [recoveryNotice, setRecoveryNotice] = useState<string | null>(null);

  // Step 1: Scan QR or Validate Unit Code
  const handleScanSimulate = async () => {
    setScanning(true);
    clearError();
    setTimeout(async () => {
      const ok = await verifyDevice(deviceUidInput);
      setScanning(false);
      if (ok) {
        setActiveStep(2);
      }
    }, 1200);
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    const ok = await verifyDevice(deviceUidInput);
    if (ok) {
      setActiveStep(2);
    }
  };

  // Step 2: Auth Submit
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    if (authTab === 'register') {
      const ok = await register(password, fullName, email, phone);
      if (ok) setActiveStep(3);
    } else if (authTab === 'login') {
      const ok = await login(email, password);
      if (ok) setActiveStep(3);
    } else if (authTab === 'forgot') {
      const res = await forgotPassword(email);
      if (res.success) {
        setRecoveryNotice(`Reset code: ${res.demoCode || 'Sent to email'}. Enter it below.`);
      }
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    const ok = await resetPassword(email, resetCode, newPassword);
    if (ok) {
      setRecoveryNotice('Password successfully reset. Please log in.');
      setAuthTab('login');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col justify-between relative overflow-hidden select-none">
      {/* Background clinical pattern */}
      <div className="pointer-events-none absolute inset-0 pattern-dots-subtle opacity-40 z-0" />
      <div className="pointer-events-none absolute -top-40 right-10 w-96 h-96 bg-sky-200/40 rounded-full blur-3xl z-0" />

      {/* Top Header */}
      <header className="border-b border-slate-200 bg-white/95 backdrop-blur-md sticky top-0 z-20 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-600 to-cyan-600 text-white flex items-center justify-center font-display font-black text-xl shadow-md">
              <Cpu size={22} className="text-white" />
            </div>
            <div>
              <span className="font-display font-black text-xl tracking-tight leading-none text-slate-900 block">
                SMART TABLET FEEDER
              </span>
              <span className="font-mono text-[10px] text-sky-700 font-bold uppercase tracking-widest">
                HARDWARE PAIRING & DEVICE ONBOARDING
              </span>
            </div>
          </div>

          {/* Stepper Progress */}
          <div className="flex items-center gap-2 font-mono text-xs">
            <span
              className={`px-2.5 py-1 rounded-full font-bold uppercase text-[10px] ${
                activeStep === 1
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-100 text-slate-600 border border-slate-200'
              }`}
            >
              1. Pair QR / Code
            </span>
            <span className="text-slate-300">→</span>
            <span
              className={`px-2.5 py-1 rounded-full font-bold uppercase text-[10px] ${
                activeStep === 2
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-100 text-slate-600 border border-slate-200'
              }`}
            >
              2. Credentials
            </span>
            <span className="text-slate-300">→</span>
            <span
              className={`px-2.5 py-1 rounded-full font-bold uppercase text-[10px] ${
                activeStep === 3
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-100 text-slate-600 border border-slate-200'
              }`}
            >
              3. Select Mode
            </span>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 relative z-10">
        <div className="max-w-xl w-full bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden">
          {/* Error Banner */}
          {error && (
            <div className="bg-rose-50 border-b border-rose-200 p-3.5 flex items-center justify-between text-rose-800 text-xs font-mono">
              <div className="flex items-center gap-2">
                <AlertCircle size={16} className="text-rose-600 shrink-0" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={clearError}
                className="text-rose-500 hover:text-rose-800 font-bold ml-2 text-sm"
              >
                ✕
              </button>
            </div>
          )}

          {/* =========================================================================
              STEP 1: HARDWARE QR SCAN OR UNIQUE CODE ENTRY
              ========================================================================= */}
          {activeStep === 1 && (
            <div className="p-6 sm:p-8 space-y-6">
              <div className="text-center space-y-1.5">
                <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-sky-700 bg-sky-50 border border-sky-200 rounded-full px-3 py-1">
                  <ScanLine size={13} className="text-sky-600" />
                  <span>STEP 1 // HARDWARE LINK</span>
                </div>
                <h1 className="text-2xl font-display font-black text-slate-900 tracking-tight">
                  Connect Your Rotary Feeder Unit
                </h1>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Scan the QR code stamped onto the 10-slot rotary feeder chassis, or manually input the unique unit hardware serial code.
                </p>
              </div>

              {/* Mode Toggle: QR Camera vs Manual Code */}
              <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs font-mono font-bold">
                <button
                  type="button"
                  onClick={() => setScanMode('qr')}
                  className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-2 transition-all ${
                    scanMode === 'qr'
                      ? 'bg-white text-sky-700 shadow-sm font-black'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <QrCode size={15} />
                  <span>SCAN CHASSIS QR</span>
                </button>
                <button
                  type="button"
                  onClick={() => setScanMode('manual')}
                  className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-2 transition-all ${
                    scanMode === 'manual'
                      ? 'bg-white text-sky-700 shadow-sm font-black'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <KeyRound size={15} />
                  <span>MANUAL UNIT CODE</span>
                </button>
              </div>

              {scanMode === 'qr' ? (
                <div className="space-y-4">
                  {/* Simulated Scanner Viewport */}
                  <div className="relative aspect-video rounded-xl border-2 border-dashed border-sky-300 bg-slate-900 flex flex-col items-center justify-center overflow-hidden p-6 text-white text-center">
                    {/* Laser Scanning Animation Bar */}
                    <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent animate-pulse shadow-[0_0_15px_#22d3ee]" />

                    <div className="w-32 h-32 border-2 border-cyan-400 rounded-xl relative flex items-center justify-center mb-3 bg-white/5">
                      <QrCode size={72} className="text-cyan-300 opacity-80" />
                      <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-cyan-300" />
                      <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-cyan-300" />
                      <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-cyan-300" />
                      <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-cyan-300" />
                    </div>

                    <span className="font-mono text-xs font-bold text-cyan-200">
                      POINT CAMERA AT FEEDER QR CODE
                    </span>
                    <span className="font-mono text-[10px] text-slate-400 mt-1">
                      Targeting Chassis ID: <span className="text-white font-bold">{deviceUidInput}</span>
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleScanSimulate}
                    disabled={scanning || loading}
                    className="w-full btn-primary py-3 rounded-xl font-mono text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md"
                  >
                    {scanning ? (
                      <>
                        <RefreshCw size={15} className="animate-spin text-white" />
                        <span>VERIFYING HARDWARE CHIP...</span>
                      </>
                    ) : (
                      <>
                        <ScanLine size={16} />
                        <span>TRIGGER INSTANT QR CODE SCAN</span>
                      </>
                    )}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleManualSubmit} className="space-y-4">
                  <div>
                    <label className="block font-mono text-[11px] font-bold uppercase text-slate-700 mb-1">
                      Dispensing Unit Hardware Code (Serial UID)
                    </label>
                    <div className="relative">
                      <KeyRound size={16} className="absolute left-3.5 top-3.5 text-slate-400" />
                      <input
                        type="text"
                        value={deviceUidInput}
                        onChange={(e) => setDeviceUidInput(e.target.value.toUpperCase())}
                        placeholder="e.g. STF-8820-A1"
                        required
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 font-mono text-sm uppercase font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white"
                      />
                    </div>
                    <span className="font-mono text-[10px] text-slate-500 mt-1 block">
                      Found on the bottom aluminum plate of the 10-slot rotary feeder unit.
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full btn-primary py-3 rounded-xl font-mono text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md"
                  >
                    <span>VALIDATE UNIQUE UNIT CODE</span>
                    <ArrowRight size={15} />
                  </button>
                </form>
              )}
            </div>
          )}

          {/* =========================================================================
              STEP 2: CREATE LOGIN CREDENTIALS / SIGN IN / FORGOT PASSWORD
              ========================================================================= */}
          {activeStep === 2 && (
            <div className="p-6 sm:p-8 space-y-6">
              {/* Device Paired Banner */}
              <div className="bg-sky-50 border border-sky-200 rounded-xl p-3 flex items-center justify-between text-xs font-mono">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 size={18} className="text-emerald-600" />
                  <div>
                    <span className="font-bold text-slate-900 block">
                      DEVICE LINKED: {pairedDevice?.deviceUid}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      Model: {pairedDevice?.model} • 1 Device = 1 Credential
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveStep(1)}
                  className="text-sky-700 hover:text-sky-900 text-[10px] underline font-bold"
                >
                  CHANGE
                </button>
              </div>

              {/* Recovery notice banner if active */}
              {recoveryNotice && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs font-mono text-emerald-800 flex items-center gap-2">
                  <Sparkles size={16} className="text-emerald-600 shrink-0" />
                  <span>{recoveryNotice}</span>
                </div>
              )}

              {/* Tabs: Register / Login / Forgot Password */}
              <div className="flex border-b border-slate-200 pb-1 gap-4 font-mono text-xs">
                <button
                  type="button"
                  onClick={() => setAuthTab('register')}
                  className={`pb-2 border-b-2 font-bold uppercase transition-all ${
                    authTab === 'register'
                      ? 'border-sky-600 text-sky-700'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Create Device Credentials
                </button>
                <button
                  type="button"
                  onClick={() => setAuthTab('login')}
                  className={`pb-2 border-b-2 font-bold uppercase transition-all ${
                    authTab === 'login'
                      ? 'border-sky-600 text-sky-700'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setAuthTab('forgot')}
                  className={`pb-2 border-b-2 font-bold uppercase transition-all ${
                    authTab === 'forgot'
                      ? 'border-sky-600 text-sky-700'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Forgot Password?
                </button>
              </div>

              {/* Auth Forms */}
              {authTab === 'register' && (
                <form onSubmit={handleAuthSubmit} className="space-y-3.5">
                  <div>
                    <label className="block font-mono text-[10px] font-bold uppercase text-slate-700 mb-1">
                      Primary Patient / Operator Full Name
                    </label>
                    <div className="relative">
                      <User size={15} className="absolute left-3.5 top-3 text-slate-400" />
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Johnathan Miller"
                        required
                        className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 font-sans text-xs text-slate-900 bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] font-bold uppercase text-slate-700 mb-1">
                      Registered Email Address
                    </label>
                    <div className="relative">
                      <Mail size={15} className="absolute left-3.5 top-3 text-slate-400" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="patient@health.org"
                        required
                        className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 font-sans text-xs text-slate-900 bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] font-bold uppercase text-slate-700 mb-1">
                      Master Device Access Password
                    </label>
                    <div className="relative">
                      <Lock size={15} className="absolute left-3.5 top-3 text-slate-400" />
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        required
                        className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 font-sans text-xs text-slate-900 bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] font-bold uppercase text-slate-700 mb-1">
                      Emergency Alert Contact (Optional)
                    </label>
                    <div className="relative">
                      <Phone size={15} className="absolute left-3.5 top-3 text-slate-400" />
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+1-555-019-2834"
                        className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 font-sans text-xs text-slate-900 bg-white"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full btn-primary py-2.5 rounded-xl font-mono text-xs uppercase tracking-wider flex items-center justify-center gap-2 mt-4 shadow-sm"
                  >
                    <ShieldCheck size={16} />
                    <span>BIND DEVICE & CREATE ACCOUNT</span>
                  </button>
                </form>
              )}

              {authTab === 'login' && (
                <form onSubmit={handleAuthSubmit} className="space-y-3.5">
                  <div>
                    <label className="block font-mono text-[10px] font-bold uppercase text-slate-700 mb-1">
                      Registered Email
                    </label>
                    <div className="relative">
                      <Mail size={15} className="absolute left-3.5 top-3 text-slate-400" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="patient@health.org"
                        required
                        className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 font-sans text-xs text-slate-900 bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] font-bold uppercase text-slate-700 mb-1">
                      Device Password
                    </label>
                    <div className="relative">
                      <Lock size={15} className="absolute left-3.5 top-3 text-slate-400" />
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        required
                        className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 font-sans text-xs text-slate-900 bg-white"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full btn-primary py-2.5 rounded-xl font-mono text-xs uppercase tracking-wider flex items-center justify-center gap-2 mt-4 shadow-sm"
                  >
                    <span>LOGIN & ACCESS DISPENSER</span>
                    <ArrowRight size={15} />
                  </button>
                </form>
              )}

              {authTab === 'forgot' && (
                <div className="space-y-4">
                  <form onSubmit={handleAuthSubmit} className="space-y-3">
                    <div>
                      <label className="block font-mono text-[10px] font-bold uppercase text-slate-700 mb-1">
                        Enter Registered Account Email
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="patient@health.org"
                        required
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 font-sans text-xs text-slate-900 bg-white"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full btn-secondary py-2 rounded-lg font-mono text-xs uppercase font-bold"
                    >
                      REQUEST PASSWORD RECOVERY CODE
                    </button>
                  </form>

                  {/* Reset Password Form */}
                  <form onSubmit={handleResetSubmit} className="pt-3 border-t border-slate-200 space-y-3">
                    <span className="font-mono text-[10px] font-bold uppercase text-slate-500 block">
                      Enter Recovery Code & New Password:
                    </span>
                    <input
                      type="text"
                      value={resetCode}
                      onChange={(e) => setResetCode(e.target.value)}
                      placeholder="6-Digit Reset Code (e.g. 123456)"
                      required
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono text-xs text-slate-900 bg-white"
                    />
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="New Secure Password"
                      required
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 font-sans text-xs text-slate-900 bg-white"
                    />
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full btn-primary py-2 rounded-lg font-mono text-xs uppercase font-bold"
                    >
                      UPDATE PASSWORD & RETURN TO LOGIN
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}

          {/* =========================================================================
              STEP 3: POST-LOGIN OPERATING MODE SELECTOR (AUTO VS MANUAL)
              ========================================================================= */}
          {activeStep === 3 && (
            <div className="p-6 sm:p-8 space-y-6">
              <div className="text-center space-y-1.5">
                <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-full px-3 py-1">
                  <ShieldCheck size={13} className="text-emerald-600" />
                  <span>STEP 3 // OPERATOR CONFIGURATION</span>
                </div>
                <h2 className="text-2xl font-display font-black text-slate-900 tracking-tight">
                  Select Dispenser Setup Mode
                </h2>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Welcome, <strong className="text-slate-800">{user?.fullName || 'Operator'}</strong>! Choose how you would like to program your 10-slot rotary feeder.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* AUTO MODE CARD */}
                <div
                  onClick={() => navigate('/setup/auto')}
                  className="rounded-2xl border-2 border-sky-400 bg-sky-50/50 p-5 hover:border-sky-600 hover:bg-sky-50 transition-all cursor-pointer shadow-sm relative group flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="w-10 h-10 rounded-xl bg-sky-600 text-white flex items-center justify-center font-bold shadow-md">
                      <Sparkles size={20} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-display font-black text-base text-slate-900 uppercase">
                          Auto Mode
                        </span>
                        <span className="font-mono text-[9px] bg-sky-600 text-white font-black px-1.5 py-0.5 rounded">
                          AI RX
                        </span>
                      </div>
                      <p className="font-sans text-xs text-slate-600 mt-1 leading-relaxed">
                        Upload a photo of your doctor's prescription. AI automatically extracts medicines, meal timings (*Before/After Food*), dosing periods, calculates 30-day monthly tablet totals, and suggests chamber assignments.
                      </p>
                    </div>
                  </div>
                  <div className="pt-4 flex items-center gap-2 text-xs font-mono font-bold text-sky-700 group-hover:text-sky-900">
                    <span>LAUNCH AI PRESCRIPTION SCAN</span>
                    <ArrowRight size={14} />
                  </div>
                </div>

                {/* MANUAL MODE CARD */}
                <div
                  onClick={() => navigate('/schedule')}
                  className="rounded-2xl border border-slate-300 bg-white p-5 hover:border-slate-400 hover:bg-slate-50 transition-all cursor-pointer shadow-sm relative group flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-800 text-white flex items-center justify-center font-bold shadow-md">
                      <KeyRound size={20} />
                    </div>
                    <div>
                      <span className="font-display font-black text-base text-slate-900 uppercase block">
                        Manual Mode
                      </span>
                      <p className="font-sans text-xs text-slate-600 mt-1 leading-relaxed">
                        Complete manual entry: assign any radial chamber (Slots 1–10), enter tablet names, customize clock timings, define before/after food instructions, and load inventory manually.
                      </p>
                    </div>
                  </div>
                  <div className="pt-4 flex items-center gap-2 text-xs font-mono font-bold text-slate-700 group-hover:text-slate-900">
                    <span>MANUAL DISPENSER SETUP</span>
                    <ArrowRight size={14} />
                  </div>
                </div>
              </div>

              {/* Direct Dashboard Bypass */}
              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="text-xs font-mono font-bold text-slate-500 hover:text-slate-800 underline"
                >
                  Skip to Operator Dashboard & Mechanism 3D
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-3 text-center text-[10px] font-mono text-slate-500">
        SMART TABLET FEEDER • 1-DEVICE-TO-1-CREDENTIAL BINDING • STF-10X HARDWARE PROTOTYPE
      </footer>
    </div>
  );
}
