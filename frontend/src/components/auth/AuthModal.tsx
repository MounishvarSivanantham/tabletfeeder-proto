import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import {
  X,
  ShieldCheck,
  KeyRound,
  UserPlus,
  ArrowRight,
  Sparkles,
  Lock,
  Mail,
  User,
  Briefcase,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

export function AuthModal() {
  const navigate = useNavigate();
  const {
    authModalOpen,
    authModalTab,
    authMessage,
    closeAuthModal,
    openAuthModal,
    login,
    signup,
    loginAsDemo,
  } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('Mechatronics Systems Engineer');
  const [department, setDepartment] = useState('Clinical Robotics Directorate');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!authModalOpen) return null;

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email) {
      setError('Please provide a valid operator email or ID.');
      return;
    }
    setIsLoading(true);
    try {
      await login(email, password);
      setIsLoading(false);
      navigate('/dashboard');
    } catch {
      setIsLoading(false);
      setError('Authentication failed. Check your credentials.');
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!fullName || !email) {
      setError('Please provide your full name and institutional email.');
      return;
    }
    setIsLoading(true);
    try {
      await signup(fullName, email, role, department);
      setIsLoading(false);
      navigate('/dashboard');
    } catch {
      setIsLoading(false);
      setError('Failed to provision operator credentials.');
    }
  };

  const handleDemoLogin = async (preset: 'engineer' | 'pharmacist' | 'admin') => {
    setIsLoading(true);
    await loginAsDemo(preset);
    setIsLoading(false);
    navigate('/dashboard');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      onClick={closeAuthModal}
    >
      <div
        className="bg-white border border-slate-200 rounded-2xl w-full max-w-xl text-slate-900 relative my-8 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header Strip */}
        <div className="bg-slate-50 px-6 py-4 flex items-center justify-between border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-sky-100 text-sky-700 flex items-center justify-center font-bold">
              <ShieldCheck size={18} />
            </div>
            <div>
              <span className="font-mono text-xs uppercase tracking-widest font-black text-sky-800 block">
                OPERATOR ACCESS GATEWAY
              </span>
              <span className="text-[10px] font-mono text-slate-500">
                21 CFR PART 11 AUTHENTICATION PROTOCOL
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-200/60 transition-colors"
            aria-label="Close authentication modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Informational Notification if directed by ProtectedRoute */}
        {authMessage && (
          <div className="bg-amber-50 border-b border-amber-200 p-3.5 px-6 flex items-center gap-3">
            <AlertCircle size={16} className="text-amber-600 shrink-0" />
            <p className="font-mono text-xs text-amber-800 uppercase tracking-wider font-semibold">
              {authMessage}
            </p>
          </div>
        )}

        {/* Tab Header */}
        <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50">
          <button
            type="button"
            onClick={() => {
              openAuthModal('login');
              setError(null);
            }}
            className={`py-3.5 px-4 font-mono text-xs uppercase tracking-widest font-bold transition-all flex items-center justify-center gap-2 ${
              authModalTab === 'login'
                ? 'bg-white text-sky-700 border-b-2 border-sky-600 shadow-sm'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <KeyRound size={14} className={authModalTab === 'login' ? 'text-sky-600' : ''} />
            <span>01. OPERATOR LOGIN</span>
          </button>
          <button
            type="button"
            onClick={() => {
              openAuthModal('signup');
              setError(null);
            }}
            className={`py-3.5 px-4 font-mono text-xs uppercase tracking-widest font-bold transition-all flex items-center justify-center gap-2 ${
              authModalTab === 'signup'
                ? 'bg-white text-sky-700 border-b-2 border-sky-600 shadow-sm'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <UserPlus size={14} className={authModalTab === 'signup' ? 'text-sky-600' : ''} />
            <span>02. REQUEST CREDENTIALS</span>
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {/* Quick 1-Click Instant Demo Login Banner */}
          <div className="border border-sky-200 rounded-xl p-4 bg-sky-50/70 relative shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-[10px] uppercase tracking-widest font-black bg-sky-100 text-sky-800 border border-sky-200 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1.5 shadow-sm">
                <Sparkles size={11} className="text-sky-600" /> INSTANT 1-CLICK ALL-ACCESS PRESETS
              </span>
              <span className="font-mono text-[10px] text-emerald-700 uppercase font-bold">
                NO PASSWORD REQ.
              </span>
            </div>
            <p className="font-sans text-xs text-slate-600 mb-3">
              Instantly unlock and inspect all 10 modules (Dashboard, 3D Mechanism, Simulator, Inventory, Sensors) as a verified role:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => handleDemoLogin('engineer')}
                disabled={isLoading}
                className="p-3 rounded-lg border border-slate-200 bg-white hover:border-sky-500 hover:bg-sky-50/50 hover:shadow-sm transition-all text-left group"
              >
                <div className="font-mono text-[11px] font-black uppercase text-slate-900 group-hover:text-sky-700">
                  Dr. Sarah Lin
                </div>
                <div className="font-mono text-[9px] text-slate-500 uppercase truncate">
                  Mechatronics Architect
                </div>
              </button>
              <button
                type="button"
                onClick={() => handleDemoLogin('pharmacist')}
                disabled={isLoading}
                className="p-3 rounded-lg border border-slate-200 bg-white hover:border-sky-500 hover:bg-sky-50/50 hover:shadow-sm transition-all text-left group"
              >
                <div className="font-mono text-[11px] font-black uppercase text-slate-900 group-hover:text-sky-700">
                  Marcus Vance, PharmD
                </div>
                <div className="font-mono text-[9px] text-slate-500 uppercase truncate">
                  Chief Pharmacist
                </div>
              </button>
              <button
                type="button"
                onClick={() => handleDemoLogin('admin')}
                disabled={isLoading}
                className="p-3 rounded-lg border border-slate-200 bg-white hover:border-sky-500 hover:bg-sky-50/50 hover:shadow-sm transition-all text-left group"
              >
                <div className="font-mono text-[11px] font-black uppercase text-slate-900 group-hover:text-sky-700">
                  Elena Rostova
                </div>
                <div className="font-mono text-[9px] text-slate-500 uppercase truncate">
                  Operational Director
                </div>
              </button>
            </div>
          </div>

          <div className="relative flex items-center justify-center">
            <div className="border-t border-slate-200 w-full" />
            <span className="bg-white px-3 font-mono text-[10px] uppercase tracking-widest text-slate-500 shrink-0 font-bold">
              OR ENTER INSTITUTIONAL CREDENTIALS
            </span>
          </div>

          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 text-rose-700 p-3 font-mono text-xs uppercase tracking-wider flex items-center gap-2">
              <AlertCircle size={14} className="shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {/* Form Content */}
          {authModalTab === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block font-mono text-xs uppercase tracking-wider font-bold mb-1.5 flex items-center gap-1.5 text-slate-700">
                  <Mail size={13} className="text-sky-600" />
                  <span>OPERATOR EMAIL OR IDENTIFIER</span>
                </label>
                <input
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. operator@dispatch-medtech.org"
                  className="w-full input-newsprint text-sm p-3 rounded-lg border border-slate-300 focus:border-sky-600 text-slate-900"
                  autoFocus
                />
              </div>

              <div>
                <label className="block font-mono text-xs uppercase tracking-wider font-bold mb-1.5 flex items-center gap-1.5 text-slate-700">
                  <Lock size={13} className="text-sky-600" />
                  <span>SECURITY PASSPHRASE</span>
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full input-newsprint text-sm p-3 rounded-lg border border-slate-300 focus:border-sky-600 text-slate-900"
                />
                <span className="font-mono text-[10px] text-slate-500 mt-1 block">
                  Prototype simulator accepts any passphrase for verified institutional domains.
                </span>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full btn-primary h-12 text-sm font-mono tracking-widest rounded-lg flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
                >
                  {isLoading ? (
                    <span>AUTHENTICATING OPERATOR...</span>
                  ) : (
                    <>
                      <span>SIGN IN & ENTER ALL-ACCESS DASHBOARD</span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSignupSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-xs uppercase tracking-wider font-bold mb-1.5 flex items-center gap-1.5 text-slate-700">
                    <User size={13} className="text-sky-600" />
                    <span>FULL OPERATOR NAME</span>
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Dr. Julian Vance"
                    className="w-full input-newsprint text-sm p-3 rounded-lg border border-slate-300 text-slate-900"
                    autoFocus
                  />
                </div>
                <div>
                  <label className="block font-mono text-xs uppercase tracking-wider font-bold mb-1.5 flex items-center gap-1.5 text-slate-700">
                    <Mail size={13} className="text-sky-600" />
                    <span>INSTITUTIONAL EMAIL</span>
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="j.vance@clinic-robotics.org"
                    className="w-full input-newsprint text-sm p-3 rounded-lg border border-slate-300 text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-xs uppercase tracking-wider font-bold mb-1.5 flex items-center gap-1.5 text-slate-700">
                    <Briefcase size={13} className="text-sky-600" />
                    <span>ASSIGNED ROLE</span>
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full input-newsprint text-sm p-3 rounded-lg border border-slate-300 text-slate-900 font-mono bg-white"
                  >
                    <option value="Mechatronics Systems Engineer">Mechatronics Systems Engineer</option>
                    <option value="Clinical Pharmacist">Clinical Pharmacist</option>
                    <option value="Hardware QA & Tolerance Auditor">Hardware QA & Tolerance Auditor</option>
                    <option value="Chief Biomedical Director">Chief Biomedical Director</option>
                  </select>
                </div>
                <div>
                  <label className="block font-mono text-xs uppercase tracking-wider font-bold mb-1.5 text-slate-700">
                    DEPARTMENT / FACILITY
                  </label>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="e.g. Autonomous Dispensing Lab"
                    className="w-full input-newsprint text-sm p-3 rounded-lg border border-slate-300 text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-xs uppercase tracking-wider font-bold mb-1.5 flex items-center gap-1.5 text-slate-700">
                  <Lock size={13} className="text-sky-600" />
                  <span>SET PASSPHRASE</span>
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full input-newsprint text-sm p-3 rounded-lg border border-slate-300 text-slate-900"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full btn-primary h-12 text-sm font-mono tracking-widest rounded-lg flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
                >
                  {isLoading ? (
                    <span>PROVISIONING OPERATOR SESSION...</span>
                  ) : (
                    <>
                      <span>PROVISION ACCOUNT & UNLOCK ALL-ACCESS DASHBOARD</span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* Regulatory Footer */}
          <div className="border-t border-slate-200 pt-4 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono uppercase text-slate-500">
            <span className="flex items-center gap-1.5 text-emerald-700 font-semibold">
              <CheckCircle2 size={13} className="text-emerald-600" />
              ALL-ACCESS PRIVILEGES PRE-AUTHORIZED
            </span>
            <span>21 CFR PART 11 AUDIT LOG ENABLED</span>
          </div>
        </div>
      </div>
    </div>
  );
}
