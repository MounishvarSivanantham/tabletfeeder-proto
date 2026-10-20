import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MediRotaryLogo } from '../components/common/MediRotaryLogo';
import { HeroMechanismCanvas } from '../components/3d/HeroMechanismCanvas';
import { DiscScene } from '../components/3d/DiscScene';
import { useSimulationStore } from '../stores/simulationStore';
import {
  ArrowRight,
  CheckCircle2,
  RotateCw,
  Play,
  Cpu,
  Radio,
  ShieldCheck,
  AlertCircle,
  FileText,
  Sparkles,
  QrCode,
  Menu,
  X,
  ChevronRight,
  Maximize2,
} from 'lucide-react';

export function LandingPage() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'blueprint' | 'tolerances' | 'electronics'>('blueprint');

  // Simulation store bindings for deep-dive section
  const motor = useSimulationStore((s) => s.motor);
  const sensors = useSimulationStore((s) => s.sensors);
  const explodedView = useSimulationStore((s) => s.explodedView);
  const cutawayView = useSimulationStore((s) => s.cutawayView);
  const setExplodedView = useSimulationStore((s) => s.setExplodedView);
  const setCutawayView = useSimulationStore((s) => s.setCutawayView);
  const setCameraPreset = useSimulationStore((s) => s.setCameraPreset);
  const updateMotor = useSimulationStore((s) => s.updateMotor);
  const isDispensing = useSimulationStore((s) => s.isDispensing);
  const setIsDispensing = useSimulationStore((s) => s.setIsDispensing);
  const setActiveSequenceStep = useSimulationStore((s) => s.setActiveSequenceStep);
  const addTrayItem = useSimulationStore((s) => s.addTrayItem);
  const dispensedItemsInTray = useSimulationStore((s) => s.dispensedItemsInTray);
  const clearCollectionTray = useSimulationStore((s) => s.clearCollectionTray);

  // Smooth scroll handler
  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const elem = document.getElementById(id);
    if (elem) {
      elem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Close mobile menu on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Single-Tablet Dispense Test Sequence trigger in the interactive lab
  const handleTestDispense = () => {
    if (isDispensing) return;
    setIsDispensing(true);
    setActiveSequenceStep(1);

    // Step 1 -> 2 -> 3 -> 4 -> 5 -> 6 sequence simulation
    setTimeout(() => setActiveSequenceStep(2), 400);
    setTimeout(() => {
      setActiveSequenceStep(3);
      updateMotor({ currentAngle: (motor.currentAngle + 36) % 360 });
    }, 900);
    setTimeout(() => setActiveSequenceStep(4), 1400);
    setTimeout(() => {
      setActiveSequenceStep(5);
      addTrayItem({
        medicineName: 'Medicine Alpha 500mg',
        type: 'TABLET',
      });
    }, 1900);
    setTimeout(() => {
      setActiveSequenceStep(6);
      setIsDispensing(false);
    }, 2500);
  };

  return (
    <div className="min-h-screen bg-[#FAF9F5] text-[#121616] font-sans selection:bg-teal-600 selection:text-white flex flex-col justify-between relative overflow-x-hidden">
      {/* Precision Background Pattern */}
      <div className="pointer-events-none fixed inset-0 pattern-medi-grid opacity-75 z-0" />

      {/* =====================================================================
          1. NAVIGATION BAR
      ====================================================================== */}
      <header className="sticky top-0 z-50 bg-[#FAF9F5]/90 backdrop-blur-md border-b medi-hairline select-none transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
          {/* Left: Custom MediRotary AI Brand Mark */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded-lg p-1"
          >
            <MediRotaryLogo size={36} showWordmark={true} variant="brand" />
          </button>

          {/* Center Navigation Links (Desktop) */}
          <nav className="hidden md:flex items-center gap-8 font-mono text-xs font-semibold tracking-wider text-[#173F3A]/80 uppercase">
            <button
              type="button"
              onClick={() => scrollToSection('product')}
              className="hover:text-teal-700 transition-colors py-1"
            >
              Product
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="hover:text-teal-700 transition-colors py-1"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('mechanism-lab')}
              className="hover:text-teal-700 transition-colors py-1 flex items-center gap-1.5"
            >
              <RotateCw size={12} className="text-teal-600 animate-spin-slow" />
              <span>Mechanism Lab</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('technology')}
              className="hover:text-teal-700 transition-colors py-1"
            >
              Technology
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('safety')}
              className="hover:text-teal-700 transition-colors py-1"
            >
              Safety
            </button>
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden sm:flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/onboard')}
              className="px-3.5 py-2 rounded-lg font-mono text-xs font-bold uppercase tracking-wider text-[#173F3A] hover:bg-[#173F3A]/5 border medi-hairline transition-colors"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('mechanism-lab')}
              className="px-4 py-2 rounded-lg font-mono text-xs font-bold uppercase tracking-wider bg-[#173F3A] hover:bg-[#112926] text-white shadow-sm transition-all hover:shadow"
            >
              Explore the Device
            </button>
          </div>

          {/* Mobile Menu Hamburger Button */}
          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="p-2 rounded-lg border medi-hairline text-[#173F3A] hover:bg-black/5"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-b medi-hairline bg-[#FAF9F5] px-6 py-6 space-y-4 font-mono text-sm uppercase tracking-wider">
            <button
              type="button"
              onClick={() => scrollToSection('product')}
              className="block w-full text-left py-2 text-[#173F3A] hover:text-teal-700 font-bold"
            >
              Product
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="block w-full text-left py-2 text-[#173F3A] hover:text-teal-700 font-bold"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('mechanism-lab')}
              className="block w-full text-left py-2 text-teal-700 font-bold flex items-center justify-between"
            >
              <span>Mechanism Lab (3D)</span>
              <RotateCw size={14} />
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('technology')}
              className="block w-full text-left py-2 text-[#173F3A] hover:text-teal-700 font-bold"
            >
              Technology & Specs
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('safety')}
              className="block w-full text-left py-2 text-[#173F3A] hover:text-teal-700 font-bold"
            >
              Safety Architecture
            </button>
            <div className="pt-4 border-t medi-hairline flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => navigate('/onboard')}
                className="w-full py-2.5 rounded-lg border medi-hairline text-center text-xs font-bold text-[#173F3A]"
              >
                Sign In / Pair Hardware
              </button>
              <button
                type="button"
                onClick={() => navigate('/setup/auto')}
                className="w-full py-2.5 rounded-lg bg-[#173F3A] text-white text-center text-xs font-bold"
              >
                Auto Mode (AI Rx)
              </button>
            </div>
          </div>
        )}
      </header>

      {/* =====================================================================
          2. HERO SECTION — THE PRIMARY DESIGN OBJECTIVE
          Occupies 85-100% desktop viewport, asymmetric 42% text / 58% 3D CAD
      ====================================================================== */}
      <section className="relative z-10 min-h-[calc(100vh-4.5rem)] flex items-center py-8 lg:py-12 border-b medi-hairline">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left 42% Column: Editorial Typography, Value Proposition & Actions */}
            <div className="lg:col-span-5 space-y-6 lg:pr-4">
              {/* Technical Eyebrow */}
              <div className="inline-flex items-center gap-2 border border-[#173F3A]/20 rounded-full px-3.5 py-1 bg-[#173F3A]/5 text-[#173F3A] font-mono text-[10px] font-bold uppercase tracking-widest">
                <span className="w-2 h-2 rounded-full bg-teal-600 animate-pulse inline-block" />
                <span>INTELLIGENCE IN MOTION // VIRTUAL PROTOTYPE</span>
              </div>

              {/* Main Bold Editorial Headline */}
              <div className="space-y-2">
                <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#3B7E74] font-bold">
                  Meet MediRotary AI
                </p>
                <h1 className="text-4xl sm:text-5xl lg:text-[3.75rem] font-display font-extrabold tracking-tight leading-[1.05] text-[#121616]">
                  Precision in Every Dose.
                </h1>
              </div>

              {/* Supporting Description */}
              <p className="font-sans text-base sm:text-lg text-[#525B58] leading-relaxed max-w-xl">
                Intelligent medication scheduling meets precision rotary dispensing—helping transform complex medication routines into a clearer, more organized experience.
              </p>

              {/* Primary and Secondary CTAs */}
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => scrollToSection('mechanism-lab')}
                  className="px-6 py-3.5 rounded-xl bg-[#173F3A] hover:bg-[#112926] text-white font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2.5 shadow-md hover:shadow-lg transition-all"
                >
                  <span>Explore the Device</span>
                  <ArrowRight size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('how-it-works')}
                  className="px-5 py-3.5 rounded-xl border border-[#173F3A]/30 hover:bg-[#173F3A]/5 text-[#173F3A] font-mono text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  See How It Works
                </button>
              </div>

              {/* Prototype Clarification & Fast-Track Actions */}
              <div className="pt-2 space-y-3">
                <p className="font-mono text-[11px] text-[#858B88] tracking-wide">
                  Explore the virtual prototype • 10 configurable radial chambers
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => navigate('/onboard')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#173F3A]/15 text-[#173F3A] hover:border-[#173F3A]/40 font-mono text-[10px] font-bold uppercase tracking-wider transition-all shadow-2xs"
                  >
                    <QrCode size={13} className="text-teal-700" />
                    <span>Pair Device (QR / Code)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate('/setup/auto')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-50 border border-teal-200 text-teal-900 hover:bg-teal-100 font-mono text-[10px] font-bold uppercase tracking-wider transition-all shadow-2xs"
                  >
                    <Sparkles size={13} className="text-teal-600" />
                    <span>Auto Mode (AI Rx)</span>
                  </button>
                </div>
              </div>

              {/* Live Virtual Telemetry Badge */}
              <div className="pt-3 border-t medi-hairline grid grid-cols-3 gap-3 text-center">
                <div className="p-2.5 rounded-lg bg-white border medi-hairline">
                  <span className="font-mono text-[9px] uppercase tracking-wider text-[#858B88] font-bold block">
                    CHAMBERS
                  </span>
                  <span className="font-mono text-lg font-extrabold text-[#121616]">10 SLOTS</span>
                </div>
                <div className="p-2.5 rounded-lg bg-white border medi-hairline">
                  <span className="font-mono text-[9px] uppercase tracking-wider text-[#858B88] font-bold block">
                    INDEX STEP
                  </span>
                  <span className="font-mono text-lg font-extrabold text-[#173F3A]">36.0°</span>
                </div>
                <div className="p-2.5 rounded-lg bg-white border medi-hairline">
                  <span className="font-mono text-[9px] uppercase tracking-wider text-[#858B88] font-bold block">
                    SINGULATOR
                  </span>
                  <span className="font-mono text-lg font-extrabold text-teal-700">1 UNIT</span>
                </div>
              </div>
            </div>

            {/* Right 58% Column: Interactive 3D Rotary Mechanism Hero Canvas */}
            <div className="lg:col-span-7 h-[460px] sm:h-[520px] lg:h-[620px] w-full relative">
              <HeroMechanismCanvas
                onInspectClick={() => scrollToSection('mechanism-lab')}
                className="w-full h-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. SECTION 1: PRODUCT INTRODUCTION
          "Medication management, reimagined."
      ====================================================================== */}
      <section id="product" className="py-20 lg:py-28 relative z-10 border-b medi-hairline bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: Editorial Overview */}
            <div className="lg:col-span-5 space-y-6">
              <div className="inline-flex items-center gap-2 border border-[#173F3A]/20 rounded-full px-3 py-1 bg-[#173F3A]/5 text-[#173F3A] font-mono text-[10px] font-bold uppercase tracking-widest">
                <span>PHYSICAL MECHATRONICS + CLINICAL INTELLIGENCE</span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-extrabold tracking-tight text-[#121616] leading-tight">
                Medication management, reimagined.
              </h2>

              <p className="font-sans text-[#525B58] text-base sm:text-lg leading-relaxed">
                MediRotary AI bridges high-resolution digital scheduling with physical rotary automation. Built on a 10-column radial carousel, each chamber isolates medication inventory while a calibrated single-pocket singulator dispenses exactly one pill per mechanical cycle.
              </p>

              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-3.5">
                  <div className="w-6 h-6 rounded-full bg-teal-100 text-teal-800 flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 size={16} />
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-sm text-[#121616]">
                      Deterministic Rotary Indexing
                    </h4>
                    <p className="font-sans text-xs text-[#525B58] mt-0.5">
                      36° rotational increments driven by closed-loop stepper kinematics eliminate sorting jams and ensure predictable chamber positioning.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-6 h-6 rounded-full bg-teal-100 text-teal-800 flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 size={16} />
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-sm text-[#121616]">
                      Single-Tablet Singulation Pocket
                    </h4>
                    <p className="font-sans text-xs text-[#525B58] mt-0.5">
                      The recessed pocket geometry accepts only one pill from the active column before rotating to the 12mm exit chute.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-6 h-6 rounded-full bg-teal-100 text-teal-800 flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 size={16} />
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-sm text-[#121616]">
                      Simulated Photoelectric Drop Sensor
                    </h4>
                    <p className="font-sans text-xs text-[#525B58] mt-0.5">
                      An optical IR beam monitors the exit path, verifying physical drop into the collection tray before acknowledging cycle completion.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Blueprint Specification Card */}
            <div className="lg:col-span-7 bg-[#FAF9F5] border-2 border-[#121616] p-6 sm:p-8 rounded-2xl shadow-xl">
              {/* Specification Document Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#121616]/20 pb-4 mb-6">
                <div>
                  <span className="font-mono text-[9px] uppercase tracking-widest text-[#858B88] font-bold block">
                    ENGINEERING SPECIFICATION REGISTER
                  </span>
                  <h3 className="font-mono font-bold text-base text-[#121616] uppercase">
                    DOC. NO. STF-120-REV3 • DIGITAL TWIN
                  </h3>
                </div>
                {/* Tabs */}
                <div className="flex items-center gap-1 bg-white border border-[#121616]/20 p-1 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setActiveTab('blueprint')}
                    className={`px-3 py-1 font-mono text-[10px] font-bold uppercase rounded ${
                      activeTab === 'blueprint'
                        ? 'bg-[#173F3A] text-white'
                        : 'text-[#858B88] hover:text-[#121616]'
                    }`}
                  >
                    Dimensions
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('tolerances')}
                    className={`px-3 py-1 font-mono text-[10px] font-bold uppercase rounded ${
                      activeTab === 'tolerances'
                        ? 'bg-[#173F3A] text-white'
                        : 'text-[#858B88] hover:text-[#121616]'
                    }`}
                  >
                    Tolerances
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('electronics')}
                    className={`px-3 py-1 font-mono text-[10px] font-bold uppercase rounded ${
                      activeTab === 'electronics'
                        ? 'bg-[#173F3A] text-white'
                        : 'text-[#858B88] hover:text-[#121616]'
                    }`}
                  >
                    Actuation
                  </button>
                </div>
              </div>

              {/* Dynamic Tab Content */}
              {activeTab === 'blueprint' && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 font-mono text-xs">
                  <div className="bg-white border border-[#121616]/10 p-3 rounded-lg">
                    <span className="text-[10px] text-[#858B88] uppercase block">ROTOR DIAMETER</span>
                    <span className="text-sm font-bold text-[#121616]">120.0 mm</span>
                    <span className="text-[9px] text-[#858B88] block mt-1">SLA/PETG PRINTABLE</span>
                  </div>
                  <div className="bg-white border border-[#121616]/10 p-3 rounded-lg">
                    <span className="text-[10px] text-[#858B88] uppercase block">CHAMBERS</span>
                    <span className="text-sm font-bold text-[#121616]">10 Radial</span>
                    <span className="text-[9px] text-[#858B88] block mt-1">36° ARC STEPPING</span>
                  </div>
                  <div className="bg-white border border-[#121616]/10 p-3 rounded-lg">
                    <span className="text-[10px] text-[#858B88] uppercase block">SLOT CAPACITY</span>
                    <span className="text-sm font-bold text-[#121616]">10 Tablets/Slot</span>
                    <span className="text-[9px] text-[#858B88] block mt-1">100 TOTAL UNITS</span>
                  </div>
                  <div className="bg-white border border-[#121616]/10 p-3 rounded-lg">
                    <span className="text-[10px] text-[#858B88] uppercase block">EXIT CHUTE</span>
                    <span className="text-sm font-bold text-[#121616]">Ø 12.0 mm</span>
                    <span className="text-[9px] text-[#858B88] block mt-1">35° GRAVITY INCLINE</span>
                  </div>
                  <div className="bg-white border border-[#121616]/10 p-3 rounded-lg">
                    <span className="text-[10px] text-[#858B88] uppercase block">POCKET RECESS</span>
                    <span className="text-sm font-bold text-[#121616]">11.5 x 4.8 mm</span>
                    <span className="text-[9px] text-[#858B88] block mt-1">CALIBRATED SINGLE FEED</span>
                  </div>
                  <div className="bg-white border border-[#121616]/10 p-3 rounded-lg">
                    <span className="text-[10px] text-[#858B88] uppercase block">CHASSIS HEIGHT</span>
                    <span className="text-sm font-bold text-[#121616]">145.0 mm</span>
                    <span className="text-[9px] text-[#858B88] block mt-1">DESK PROFILE</span>
                  </div>
                </div>
              )}

              {activeTab === 'tolerances' && (
                <div className="space-y-3 font-mono text-xs">
                  <div className="bg-white border border-[#121616]/10 p-3 rounded-lg flex items-center justify-between">
                    <div>
                      <span className="font-bold text-[#121616] block">Rotor-to-Stator Clearance Fit</span>
                      <span className="text-[10px] text-[#858B88]">Prevents thermal and print expansion binding</span>
                    </div>
                    <span className="font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded border border-teal-200">
                      0.30 mm (±0.05)
                    </span>
                  </div>
                  <div className="bg-white border border-[#121616]/10 p-3 rounded-lg flex items-center justify-between">
                    <div>
                      <span className="font-bold text-[#121616] block">Singulator Pocket Chamfer Radius</span>
                      <span className="text-[10px] text-[#858B88]">Smooth gravity shearing without pill fracture</span>
                    </div>
                    <span className="font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded border border-teal-200">
                      R 1.25 mm
                    </span>
                  </div>
                  <div className="bg-white border border-[#121616]/10 p-3 rounded-lg flex items-center justify-between">
                    <div>
                      <span className="font-bold text-[#121616] block">Drop Funnel Slide Angle</span>
                      <span className="text-[10px] text-[#858B88]">Exceeds critical angle of static friction for gelatin</span>
                    </div>
                    <span className="font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded border border-teal-200">
                      35.0° Incline
                    </span>
                  </div>
                </div>
              )}

              {activeTab === 'electronics' && (
                <div className="space-y-3 font-mono text-xs">
                  <div className="bg-white border border-[#121616]/10 p-3 rounded-lg flex items-center justify-between">
                    <div>
                      <span className="font-bold text-[#121616] block">Actuator Motor</span>
                      <span className="text-[10px] text-[#858B88]">Bipolar 4-wire NEMA 17 (1.8° step angle)</span>
                    </div>
                    <span className="font-bold text-[#173F3A]">200 Steps/Rev</span>
                  </div>
                  <div className="bg-white border border-[#121616]/10 p-3 rounded-lg flex items-center justify-between">
                    <div>
                      <span className="font-bold text-[#121616] block">Microstepping Driver</span>
                      <span className="text-[10px] text-[#858B88]">TMC2209 silent closed-loop position monitoring</span>
                    </div>
                    <span className="font-bold text-[#173F3A]">1/16th Microstepping</span>
                  </div>
                  <div className="bg-white border border-[#121616]/10 p-3 rounded-lg flex items-center justify-between">
                    <div>
                      <span className="font-bold text-[#121616] block">Exit Drop Verification</span>
                      <span className="text-[10px] text-[#858B88]">Photoelectric Infrared Optical Through-Beam</span>
                    </div>
                    <span className="font-bold text-teal-700">940 nm Wavelength</span>
                  </div>
                </div>
              )}

              {/* Bottom Notice */}
              <div className="mt-5 pt-4 border-t border-[#121616]/15 flex items-center justify-between text-[11px] font-mono text-[#858B88]">
                <span>Status: Digital Prototype Model</span>
                <button
                  type="button"
                  onClick={() => navigate('/mechanism')}
                  className="font-bold text-[#173F3A] hover:underline flex items-center gap-1"
                >
                  <span>Open Full CAD Specs</span>
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          4. SECTION 2: HOW IT WORKS (THREE-STEP CONNECTED PROCESS)
          01 — Configure  |  02 — Review  |  03 — Simulate
      ====================================================================== */}
      <section id="how-it-works" className="py-20 lg:py-28 relative z-10 border-b medi-hairline bg-[#FAF9F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Heading */}
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <div className="inline-flex items-center gap-2 border border-[#173F3A]/20 rounded-full px-3.5 py-1 bg-[#173F3A]/5 text-[#173F3A] font-mono text-[10px] font-bold uppercase tracking-widest">
              <span>WORKFLOW ARCHITECTURE</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-extrabold tracking-tight text-[#121616]">
              From Prescription to Precision
            </h2>
            <p className="font-sans text-base sm:text-lg text-[#525B58] leading-relaxed">
              MediRotary AI pairs clinical prescription parsing with strict human verification and automated mechanical indexing.
            </p>
          </div>

          {/* Connected Process Flow */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Step 1: Configure */}
            <div className="bg-white border-2 border-[#121616] p-7 rounded-2xl relative flex flex-col justify-between shadow-md">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-black px-2.5 py-1 rounded bg-[#173F3A] text-white">
                    01 — CONFIGURE
                  </span>
                  <Sparkles size={18} className="text-teal-700" />
                </div>

                <h3 className="font-display font-bold text-xl text-[#121616]">
                  Prescription Capture & Setup
                </h3>

                <p className="font-sans text-xs sm:text-sm text-[#525B58] leading-relaxed">
                  Add medications and configure dosage schedules manually or upload a doctor's prescription photo for AI clinical extraction.
                </p>

                <div className="bg-[#FAF9F5] border border-[#121616]/10 p-3 rounded-lg text-xs font-mono space-y-1.5">
                  <div className="flex items-center justify-between text-[#121616]">
                    <span>• Tablet Identification</span>
                    <span className="text-teal-700 font-bold">OCR + NLP</span>
                  </div>
                  <div className="flex items-center justify-between text-[#121616]">
                    <span>• Meal Timing Tags</span>
                    <span className="text-[#173F3A] font-bold">Before/After Food</span>
                  </div>
                  <div className="flex items-center justify-between text-[#121616]">
                    <span>• Daily Occasions</span>
                    <span className="text-[#173F3A] font-bold">Mrng/Noon/Night</span>
                  </div>
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-[#121616]/10">
                <button
                  type="button"
                  onClick={() => navigate('/setup/auto')}
                  className="w-full py-2.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-200 font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
                >
                  <span>Launch Auto Rx Scanner</span>
                  <ArrowRight size={13} />
                </button>
              </div>
            </div>

            {/* Step 2: Review & Authorize */}
            <div className="bg-white border-2 border-[#121616] p-7 rounded-2xl relative flex flex-col justify-between shadow-md">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-black px-2.5 py-1 rounded bg-teal-700 text-white">
                    02 — REVIEW
                  </span>
                  <ShieldCheck size={18} className="text-teal-700" />
                </div>

                <h3 className="font-display font-bold text-xl text-[#121616]">
                  Verification & Authorization
                </h3>

                <p className="font-sans text-xs sm:text-sm text-[#525B58] leading-relaxed">
                  Review extracted tablet details, meal periods, and recommended chamber slots. The system calculates monthly requirements before requiring explicit user authorization.
                </p>

                <div className="bg-[#FAF9F5] border border-[#121616]/10 p-3 rounded-lg text-xs font-mono space-y-1.5">
                  <div className="flex items-center justify-between text-[#121616]">
                    <span>• Chamber Order</span>
                    <span className="text-teal-700 font-bold">Slots 1 to 10</span>
                  </div>
                  <div className="flex items-center justify-between text-[#121616]">
                    <span>• Monthly Formula</span>
                    <span className="text-[#173F3A] font-bold">Doses/Day × 30</span>
                  </div>
                  <div className="flex items-center justify-between text-[#121616]">
                    <span>• Human Approval Gate</span>
                    <span className="text-amber-700 font-bold">Mandatory</span>
                  </div>
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-[#121616]/10">
                <div className="flex items-center gap-2 text-[10px] font-mono text-slate-500 bg-amber-50 border border-amber-200/60 p-2 rounded-lg">
                  <AlertCircle size={14} className="text-amber-700 shrink-0" />
                  <span>AI extraction requires human confirmation prior to physical dispensing.</span>
                </div>
              </div>
            </div>

            {/* Step 3: Simulate & Dispense */}
            <div className="bg-white border-2 border-[#121616] p-7 rounded-2xl relative flex flex-col justify-between shadow-md">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-black px-2.5 py-1 rounded bg-[#121616] text-white">
                    03 — SIMULATE
                  </span>
                  <RotateCw size={18} className="text-teal-700 animate-spin-slow" />
                </div>

                <h3 className="font-display font-bold text-xl text-[#121616]">
                  Rotary Kinematics & Dispensing
                </h3>

                <p className="font-sans text-xs sm:text-sm text-[#525B58] leading-relaxed">
                  Observe the rotary mechanism index to the exact chamber, singulate a single tablet into the calibrated pocket, and verify physical exit through the photoelectric drop sensor.
                </p>

                <div className="bg-[#FAF9F5] border border-[#121616]/10 p-3 rounded-lg text-xs font-mono space-y-1.5">
                  <div className="flex items-center justify-between text-[#121616]">
                    <span>• Stepper Motor</span>
                    <span className="text-teal-700 font-bold">Closed-Loop 36°</span>
                  </div>
                  <div className="flex items-center justify-between text-[#121616]">
                    <span>• Singulation Shearing</span>
                    <span className="text-[#173F3A] font-bold">Anti-Bridging</span>
                  </div>
                  <div className="flex items-center justify-between text-[#121616]">
                    <span>• Drop Confirmation</span>
                    <span className="text-[#173F3A] font-bold">IR Beam Break</span>
                  </div>
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-[#121616]/10">
                <button
                  type="button"
                  onClick={() => scrollToSection('mechanism-lab')}
                  className="w-full py-2.5 rounded-lg bg-[#173F3A] hover:bg-[#112926] text-white font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
                >
                  <span>Test Dispense in Lab</span>
                  <RotateCw size={13} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          5. SECTION 3: INTERACTIVE MECHANISM LAB (3D CAD DEEP-DIVE)
          Large mechanism inspection with Orbit, Zoom, Exploded View, Cutaway
      ====================================================================== */}
      <section id="mechanism-lab" className="py-20 lg:py-28 relative z-10 border-b medi-hairline bg-[#121616] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="flex flex-wrap items-end justify-between gap-6 mb-10 pb-6 border-b border-white/10">
            <div>
              <div className="inline-flex items-center gap-2 border border-teal-500/30 rounded-full px-3 py-1 bg-teal-500/10 text-teal-300 font-mono text-[10px] font-bold uppercase tracking-widest mb-3">
                <RotateCw size={12} className="animate-spin-slow text-teal-400" />
                <span>3D CAD DIGITAL TWIN // INTERACTIVE LABORATORY</span>
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-extrabold tracking-tight text-white">
                Inspect the Mechanism
              </h2>
              <p className="font-mono text-xs sm:text-sm text-slate-400 mt-2 max-w-2xl">
                Explore the 7 mechanical assembly layers: transparent lid, 10-slot rotor carousel, single-pocket singulator, base chassis, 12mm exit gate, collection tray, and NEMA 17 stepper drive.
              </p>
            </div>

            {/* Quick Actions */}
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
              <button
                type="button"
                onClick={handleTestDispense}
                disabled={isDispensing}
                className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold uppercase tracking-wider flex items-center gap-2 transition-all disabled:opacity-50 shadow-md"
              >
                <Play size={14} />
                <span>{isDispensing ? 'Dispensing Single Tablet...' : 'Trigger Dispense Test'}</span>
              </button>

              <button
                type="button"
                onClick={() => navigate('/mechanism')}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 font-bold uppercase tracking-wider flex items-center gap-2 transition-all"
              >
                <span>Full Screen CAD</span>
                <Maximize2 size={14} />
              </button>
            </div>
          </div>

          {/* Main 3D Lab Viewport */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* 3D Scene Viewport: 8 Cols */}
            <div className="lg:col-span-8 h-[500px] sm:h-[580px] rounded-2xl overflow-hidden border border-white/15 relative bg-gradient-to-b from-[#18201F] to-[#0A0D0D] shadow-2xl flex flex-col">
              {/* Top Viewport Toolbar */}
              <div className="h-12 border-b border-white/10 px-4 flex items-center justify-between bg-black/40 backdrop-blur-md z-10 text-xs font-mono">
                <div className="flex items-center gap-3">
                  <span className="font-bold text-teal-400 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-teal-400 animate-ping inline-block" />
                    KINEMATIC TWIN
                  </span>
                  <span className="text-slate-400 hidden sm:inline">
                    STEERING ANGLE: {motor.currentAngle.toFixed(1)}°
                  </span>
                </div>

                {/* Camera View Angle Presets */}
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setCameraPreset('ISOMETRIC')}
                    className="px-2 py-1 rounded bg-white/5 hover:bg-white/15 text-slate-300 text-[10px] font-bold"
                  >
                    ISO
                  </button>
                  <button
                    type="button"
                    onClick={() => setCameraPreset('TOP')}
                    className="px-2 py-1 rounded bg-white/5 hover:bg-white/15 text-slate-300 text-[10px] font-bold"
                  >
                    TOP
                  </button>
                  <button
                    type="button"
                    onClick={() => setCameraPreset('CROSS_SECTION')}
                    className="px-2 py-1 rounded bg-white/5 hover:bg-white/15 text-slate-300 text-[10px] font-bold"
                  >
                    CUTAWAY
                  </button>
                  <button
                    type="button"
                    onClick={() => setCameraPreset('FRONT')}
                    className="px-2 py-1 rounded bg-white/5 hover:bg-white/15 text-slate-300 text-[10px] font-bold"
                  >
                    FRONT
                  </button>
                </div>
              </div>

              {/* 3D Scene */}
              <div className="flex-1 w-full h-full relative">
                <DiscScene />
              </div>

              {/* Bottom Interactive Controls */}
              <div className="p-3 border-t border-white/10 bg-black/60 backdrop-blur-md flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
                <div className="flex items-center gap-3">
                  {/* Exploded View Slider */}
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-400 font-bold uppercase">EXPLODED VIEW:</span>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={explodedView}
                      onChange={(e) => setExplodedView(parseFloat(e.target.value))}
                      className="w-28 accent-teal-400 cursor-pointer"
                    />
                    <span className="text-[10px] text-teal-400 font-bold">{Math.round(explodedView * 100)}%</span>
                  </div>

                  {/* Cutaway Cross Section */}
                  <button
                    type="button"
                    onClick={() => setCutawayView(!cutawayView)}
                    className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase transition-colors ${
                      cutawayView ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40' : 'bg-white/5 text-slate-400'
                    }`}
                  >
                    Cross Section
                  </button>
                </div>

                {/* Tray Item Counter */}
                <div className="flex items-center gap-2">
                  <span className="text-slate-400 text-[11px]">DISPENSED TRAY:</span>
                  <span className="text-teal-400 font-bold">{dispensedItemsInTray.length} PILLS</span>
                  {dispensedItemsInTray.length > 0 && (
                    <button
                      type="button"
                      onClick={clearCollectionTray}
                      className="text-[10px] text-rose-400 hover:text-rose-300 uppercase underline ml-1"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Right Telemetry & Principles Card: 4 Cols */}
            <div className="lg:col-span-4 flex flex-col justify-between gap-4 bg-[#171B1B] border border-white/15 p-6 rounded-2xl">
              <div>
                <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
                  <span className="font-mono text-xs uppercase tracking-wider text-teal-400 font-bold">
                    VIRTUAL TELEMETRY
                  </span>
                  <span className="font-mono text-[10px] text-slate-400 bg-white/5 px-2 py-0.5 rounded">
                    REAL-TIME SYNC
                  </span>
                </div>

                <div className="space-y-3 font-mono text-xs">
                  <div className="bg-black/40 border border-white/5 p-3 rounded-lg flex items-center justify-between">
                    <span className="text-slate-400">Motor Step Angle</span>
                    <span className="text-white font-bold">{motor.currentAngle.toFixed(1)}°</span>
                  </div>
                  <div className="bg-black/40 border border-white/5 p-3 rounded-lg flex items-center justify-between">
                    <span className="text-slate-400">Target Chamber</span>
                    <span className="text-teal-400 font-bold">Chamber #{motor.targetSlot}</span>
                  </div>
                  <div className="bg-black/40 border border-white/5 p-3 rounded-lg flex items-center justify-between">
                    <span className="text-slate-400">Optical Drop Sensor</span>
                    <span
                      className={`font-bold ${
                        sensors.tabletDetected === 'DETECTED' ? 'text-teal-400' : 'text-slate-400'
                      }`}
                    >
                      {sensors.tabletDetected === 'DETECTED' ? 'BEAM BROKEN (Pill Detected)' : 'BEAM CLEAR'}
                    </span>
                  </div>
                  <div className="bg-black/40 border border-white/5 p-3 rounded-lg flex items-center justify-between">
                    <span className="text-slate-400">Home Switch</span>
                    <span className="text-emerald-400 font-bold">ACTIVE (0° Reference)</span>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-white/10 space-y-2.5">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400 font-bold block">
                    HOW THE MECHANISM PREVENTS JAMS:
                  </span>
                  <p className="font-sans text-xs text-slate-300 leading-relaxed">
                    1. The 10-column disc rotates until an active chamber aligns with the calibrated singulator pocket.
                  </p>
                  <p className="font-sans text-xs text-slate-300 leading-relaxed">
                    2. Exactly one tablet drops under gravity into the recess. Clearance walls prevent a second tablet from entering.
                  </p>
                  <p className="font-sans text-xs text-slate-300 leading-relaxed">
                    3. The disc advances 36° to the exit funnel where the pill falls freely through the 940nm photoelectric sensor into the collection tray.
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="w-full py-3 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-md"
                >
                  <span>Launch Operator Dashboard</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          6. SECTION 4: ENGINEERING & SAFETY ARCHITECTURE
          "Engineered for Reliability."
      ====================================================================== */}
      <section id="technology" className="py-20 lg:py-28 relative z-10 border-b medi-hairline bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <div className="inline-flex items-center gap-2 border border-[#173F3A]/20 rounded-full px-3.5 py-1 bg-[#173F3A]/5 text-[#173F3A] font-mono text-[10px] font-bold uppercase tracking-widest">
              <span>HARDWARE SAFETY & MECHATRONICS</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-extrabold tracking-tight text-[#121616]">
              Engineered for Reliability
            </h2>
            <p className="font-sans text-base sm:text-lg text-[#525B58] leading-relaxed">
              Every mechatronic subsystem is designed with failsafes, position telemetry, and deterministic physical kinematics.
            </p>
          </div>

          <div id="safety" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="p-6 rounded-2xl border medi-hairline bg-[#FAF9F5] space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#173F3A]/10 text-[#173F3A] flex items-center justify-center font-bold">
                <Cpu size={20} />
              </div>
              <h3 className="font-display font-bold text-lg text-[#121616]">
                Optical Home & Position Sync
              </h3>
              <p className="font-sans text-xs sm:text-sm text-[#525B58] leading-relaxed">
                Optical limit switches establish a zero-degree reference at boot. The stepper motor verifies mechanical homing before executing any scheduled dispensing sequence.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-6 rounded-2xl border medi-hairline bg-[#FAF9F5] space-y-3">
              <div className="w-10 h-10 rounded-xl bg-teal-500/10 text-teal-800 flex items-center justify-center font-bold">
                <Radio size={20} />
              </div>
              <h3 className="font-display font-bold text-lg text-[#121616]">
                Closed-Loop Optical Exit Gate
              </h3>
              <p className="font-sans text-xs sm:text-sm text-[#525B58] leading-relaxed">
                A 940nm photoelectric infrared sensor continuously scans the exit chute. If a pill does not register drop verification within 1500ms, the system halts and notifies the operator.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-6 rounded-2xl border medi-hairline bg-[#FAF9F5] space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#173F3A]/10 text-[#173F3A] flex items-center justify-center font-bold">
                <ShieldCheck size={20} />
              </div>
              <h3 className="font-display font-bold text-lg text-[#121616]">
                Emergency-Stop & Fault Isolation
              </h3>
              <p className="font-sans text-xs sm:text-sm text-[#525B58] leading-relaxed">
                Instantaneous mechanical e-stop cuts stepper coil power, while automated fault injection monitors empty slots, motor stalls, and inventory depletion in real time.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="p-6 rounded-2xl border medi-hairline bg-[#FAF9F5] space-y-3">
              <div className="w-10 h-10 rounded-xl bg-teal-500/10 text-teal-800 flex items-center justify-center font-bold">
                <FileText size={20} />
              </div>
              <h3 className="font-display font-bold text-lg text-[#121616]">
                Audit Event Telemetry Ledger
              </h3>
              <p className="font-sans text-xs sm:text-sm text-[#525B58] leading-relaxed">
                Every motor movement, sensor trigger, refill action, and dispensed dose is timestamped with severity ratings (INFO, WARNING, CRITICAL) for complete regulatory traceability.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="p-6 rounded-2xl border medi-hairline bg-[#FAF9F5] space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#173F3A]/10 text-[#173F3A] flex items-center justify-center font-bold">
                <QrCode size={20} />
              </div>
              <h3 className="font-display font-bold text-lg text-[#121616]">
                1-to-1 Device Hardware Pairing
              </h3>
              <p className="font-sans text-xs sm:text-sm text-[#525B58] leading-relaxed">
                Each physical unit features a laser-etched QR code and unique unit code (e.g. STF-8820-A1), tying 1 physical device strictly to 1 master credential set.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="p-6 rounded-2xl border medi-hairline bg-[#FAF9F5] space-y-3">
              <div className="w-10 h-10 rounded-xl bg-teal-500/10 text-teal-800 flex items-center justify-center font-bold">
                <Sparkles size={20} />
              </div>
              <h3 className="font-display font-bold text-lg text-[#121616]">
                Transparent Simulation Disclaimer
              </h3>
              <p className="font-sans text-xs sm:text-sm text-[#525B58] leading-relaxed">
                This project represents a high-fidelity mechatronic simulation and virtual prototype. Physical deployment requires clinical validation and regulatory certification.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          7. SECTION 5: FINAL CALL TO ACTION
          "See precision in motion."
      ====================================================================== */}
      <section className="py-20 lg:py-28 relative z-10 bg-[#173F3A] text-white overflow-hidden">
        {/* Subtle geometric circle accent */}
        <div className="pointer-events-none absolute -right-20 -bottom-20 w-96 h-96 rounded-full border border-teal-500/20 opacity-40" />
        <div className="pointer-events-none absolute -left-20 -top-20 w-96 h-96 rounded-full border border-teal-500/20 opacity-40" />

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 space-y-8">
          <div className="inline-flex items-center gap-2 border border-teal-400/30 rounded-full px-4 py-1.5 bg-teal-400/10 text-teal-200 font-mono text-xs font-bold uppercase tracking-widest">
            <span className="w-2 h-2 rounded-full bg-teal-400 animate-ping inline-block" />
            <span>READY TO EXPLORE MEDIROTARY AI</span>
          </div>

          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-display font-extrabold tracking-tight text-white leading-tight">
            See precision in motion.
          </h2>

          <p className="font-sans text-base sm:text-lg text-teal-100/80 leading-relaxed max-w-2xl mx-auto">
            Explore the virtual prototype and discover how the rotary dispensing workflow fits together—from prescription scanning to mechanical singulation.
          </p>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => navigate('/onboard')}
              className="px-7 py-4 rounded-xl bg-white hover:bg-slate-100 text-[#173F3A] font-mono text-xs font-extrabold uppercase tracking-wider flex items-center gap-2.5 shadow-xl transition-all"
            >
              <QrCode size={16} className="text-teal-700" />
              <span>Connect Hardware (QR / Code)</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/setup/auto')}
              className="px-7 py-4 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-mono text-xs font-extrabold uppercase tracking-wider flex items-center gap-2.5 shadow-xl transition-all"
            >
              <Sparkles size={16} />
              <span>Auto Mode (AI Rx Scanner)</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="px-7 py-4 rounded-xl border border-white/20 hover:bg-white/10 text-white font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all"
            >
              <span>Operator Console</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </section>

      {/* =====================================================================
          8. FOOTER
      ====================================================================== */}
      <footer className="bg-[#121616] text-white py-12 border-t border-white/10 select-none relative z-10 font-mono text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start pb-8 border-b border-white/10">
            {/* Brand column */}
            <div className="md:col-span-5 space-y-3">
              <MediRotaryLogo size={32} showWordmark={true} variant="dark" />
              <p className="font-sans text-xs text-slate-400 max-w-sm leading-relaxed pt-2">
                Precision 10-slot rotary tablet dispensing mechanism and digital twin simulator. Developed as a virtual mechatronic prototype.
              </p>
            </div>

            {/* Quick Links */}
            <div className="md:col-span-3 space-y-2">
              <span className="font-bold text-teal-400 uppercase tracking-widest block mb-1">
                SYSTEM MODULES
              </span>
              <button
                type="button"
                onClick={() => navigate('/onboard')}
                className="block text-slate-400 hover:text-white transition-colors"
              >
                Hardware QR Onboarding
              </button>
              <button
                type="button"
                onClick={() => navigate('/setup/auto')}
                className="block text-slate-400 hover:text-white transition-colors"
              >
                Auto Mode (AI Rx Scanner)
              </button>
              <button
                type="button"
                onClick={() => navigate('/mechanism')}
                className="block text-slate-400 hover:text-white transition-colors"
              >
                3D CAD Mechanism Blueprint
              </button>
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="block text-slate-400 hover:text-white transition-colors"
              >
                Operator Command Console
              </button>
            </div>

            {/* Technical Metadata */}
            <div className="md:col-span-4 space-y-2">
              <span className="font-bold text-teal-400 uppercase tracking-widest block mb-1">
                SYSTEM REGISTER
              </span>
              <div className="space-y-1 text-slate-400 text-[11px]">
                <p>Hardware Model: MediRotary STF-120-A1</p>
                <p>Stepper Indexing: 36.0° Closed Loop</p>
                <p>Singulation: Calibrated Pocket Shear</p>
                <p>Drop Sensor: 940nm Photoelectric IR</p>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-wrap items-center justify-between gap-4 text-slate-400 text-[11px]">
            <p>© {new Date().getFullYear()} MediRotary AI. All rights reserved. Virtual Mechatronic Prototype.</p>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-teal-400 inline-block" />
              <span>SIMULATED KINEMATICS ENGINE ONLINE</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
