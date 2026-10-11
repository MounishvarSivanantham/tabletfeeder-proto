import { useState } from 'react';
import { DiscScene } from '../components/3d/DiscScene';
import { ManualSlotSelector } from '../components/controls/ManualSlotSelector';
import { CadSpecsCard } from '../components/cards/CadSpecsCard';
import { FaultInjector } from '../components/controls/FaultInjector';
import { TimelinePanel } from '../components/timeline/TimelinePanel';
import { EmergencyStop } from '../components/controls/EmergencyStop';
import { useSimulation } from '../hooks/useSimulation';
import { useSimulationStore } from '../stores/simulationStore';
import {
  Compass,
  Layers,
  Eye,
  Pill,
  Play,
  Pause,
  Home,
  ChevronLeft,
  ChevronRight,
  Zap,
  ListOrdered,
  FileText,
  AlertTriangle,
  History,
} from 'lucide-react';

export function SimulatorPage() {
  const {
    motor,
    systemState,
    isDispensing,
    activeDispenseSlot,
    mode,
    isRunning,
    emergencyStopActive,
    slots,
    setMode,
    startEngine,
    stopEngine,
    homeDisc,
    rotateLeft,
    rotateRight,
    dispense,
  } = useSimulation();

  const dispenseSteps = useSimulationStore((s) => s.dispenseSteps);
  const dispenserType = useSimulationStore((s) => s.dispenserType);
  const explodedView = useSimulationStore((s) => s.explodedView);
  const cutawayView = useSimulationStore((s) => s.cutawayView);
  const activeSequenceStep = useSimulationStore((s) => s.activeSequenceStep);
  const setDispenserType = useSimulationStore((s) => s.setDispenserType);
  const setExplodedView = useSimulationStore((s) => s.setExplodedView);
  const setCutawayView = useSimulationStore((s) => s.setCutawayView);
  const setActiveSequenceStep = useSimulationStore((s) => s.setActiveSequenceStep);

  const sequenceDescriptions = [
    '1. Pocket in filling position (aligned under storage column)',
    '2. Single tablet enters single pocket under gravity',
    '3. Stepper motor indexes carousel 36° forward',
    '4. Pocket precisely aligns with 12mm outlet gate',
    '5. Unit falls through 12mm aperture, breaking optical IR beam',
    '6. Verified single dose safely seated in collection tray',
  ];

  const [activeTab, setActiveTab] = useState<'sequence' | 'specs' | 'faults' | 'chronicle'>('sequence');

  const currentSlotData = slots.find((s) => s.id === motor.currentSlot);
  const canDispense = currentSlotData && currentSlotData.quantity > 0 && !isDispensing && !emergencyStopActive;

  const handleDispense = () => {
    if (!currentSlotData?.medicineId) return;
    dispense(motor.currentSlot, currentSlotData.medicineId);
  };

  return (
    <div className="space-y-4 pb-8 select-none">
      {/* Top Architectural Workbench Toolbar */}
      <div className="bg-white border border-[#111111] p-4 hard-shadow-hover flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#CC0000] block">
            SECTION II • DIGITAL TWIN SIMULATOR
          </span>
          <h2 className="font-serif font-black text-xl sm:text-2xl text-[#111111] tracking-tight">
            120mm Rotary Carousel Mechanism
          </h2>
        </div>

        {/* CAD Model Modifiers: Geometry, Exploded, Cutaway */}
        <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono">
          {/* Geometry Selector */}
          <div className="flex border border-[#111111] bg-[#F9F9F7]">
            <button
              type="button"
              onClick={() => setDispenserType('TABLET')}
              className={`px-2.5 py-1 font-bold uppercase tracking-wider transition-colors flex items-center gap-1 ${
                dispenserType === 'TABLET'
                  ? 'bg-[#111111] text-[#F9F9F7]'
                  : 'text-[#111111] hover:bg-[#E5E5E0]'
              }`}
            >
              <Pill size={11} />
              <span>TABLET (10MM)</span>
            </button>
            <button
              type="button"
              onClick={() => setDispenserType('CAPSULE')}
              className={`px-2.5 py-1 font-bold uppercase tracking-wider transition-colors border-l border-[#111111] flex items-center gap-1 ${
                dispenserType === 'CAPSULE'
                  ? 'bg-[#111111] text-[#F9F9F7]'
                  : 'text-[#111111] hover:bg-[#E5E5E0]'
              }`}
            >
              <Pill size={11} />
              <span>CAPSULE (8MM)</span>
            </button>
          </div>

          {/* Exploded View Slider */}
          <div className="flex items-center gap-1.5 border border-[#111111] bg-[#F9F9F7] px-2.5 py-1">
            <Layers size={12} className="text-[#111111]" />
            <span className="font-bold text-[10px] text-[#737373]">EXPLODED:</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={explodedView}
              onChange={(e) => setExplodedView(parseFloat(e.target.value))}
              className="w-16 sm:w-20 accent-[#111111] cursor-pointer"
            />
            <span className="font-bold text-[10px] text-[#111111] w-7 text-right">
              {Math.round(explodedView * 100)}%
            </span>
          </div>

          {/* Cutaway Toggle */}
          <button
            type="button"
            onClick={() => setCutawayView(!cutawayView)}
            className={`flex items-center gap-1 px-2.5 py-1 border border-[#111111] font-mono text-xs font-bold uppercase tracking-wider transition-all ${
              cutawayView
                ? 'bg-[#111111] text-white'
                : 'bg-white text-[#111111] hover:bg-[#F5F5F5]'
            }`}
          >
            <Eye size={12} />
            <span>CROSS-SECTION</span>
          </button>
        </div>
      </div>

      {/* Main Grid: 2 Cols Left for 3D Viewport & Controls, 1 Col Right for Inspection Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left Column: 3D Viewport + Integrated Actuator Controls (2 Cols) */}
        <div className="lg:col-span-2 flex flex-col gap-4 min-w-0">
          {/* 3D CAD Viewport */}
          <div className="border border-[#111111] bg-white overflow-hidden hard-shadow-hover relative h-[420px] lg:h-[460px] flex flex-col">
            {/* Viewport Caption Bar */}
            <div className="flex items-center justify-between border-b border-[#111111] px-3 py-1.5 bg-[#F9F9F7] text-xs font-mono select-none shrink-0">
              <div className="flex items-center gap-2 text-[#111111] font-bold">
                <Compass size={13} />
                <span>FIG. 2.1: 3D DIGITAL TWIN ROTOR</span>
              </div>
              <div className="flex items-center gap-3 text-[10px] text-[#737373] uppercase">
                <span>SLOT: {motor.currentSlot}</span>
                <span>ANGLE: {motor.currentAngle.toFixed(1)}°</span>
                <span className="hidden sm:inline">STATE: {motor.state}</span>
              </div>
            </div>

            {/* 3D Canvas Scene */}
            <div className="flex-1 min-h-0 relative overflow-hidden">
              <DiscScene initialBgMode="paper" />
            </div>
          </div>

          {/* 6-Phase Operating Working Sequence Strip (Blueprints & Prototype Spec) */}
          <div className="bg-white border border-[#111111] p-3.5 hard-shadow-hover flex flex-col gap-2.5 select-none">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <div className="flex items-center gap-2">
                <Play size={13} className="text-[#CC0000]" />
                <span className="font-serif font-bold text-xs uppercase tracking-widest text-[#111111]">
                  WORKING SEQUENCE • SINGLE DOSE KINEMATICS (FIG. 1.3)
                </span>
              </div>
              <span className="text-[10px] font-mono text-[#111111] border border-[#111111] bg-[#F9F9F7] px-2.5 py-0.5 font-bold">
                {sequenceDescriptions[activeSequenceStep - 1]}
              </span>
            </div>

            {/* Step 1 to 6 Scrub Buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-6 border border-[#111111] bg-white text-xs font-mono">
              {[
                { step: 1, title: '1. FILL ALIGN' },
                { step: 2, title: '2. POCKET DROP' },
                { step: 3, title: '3. ROTATE 36°' },
                { step: 4, title: '4. CHUTE ALIGN' },
                { step: 5, title: '5. IR DISCHARGE' },
                { step: 6, title: '6. TRAY REST' },
              ].map(({ step, title }) => (
                <button
                  key={step}
                  type="button"
                  onClick={() => setActiveSequenceStep(step)}
                  className={`py-2 px-1.5 text-center transition-all border-r border-[#111111] last:border-r-0 flex flex-col items-center justify-center gap-0.5 ${
                    activeSequenceStep === step
                      ? 'bg-[#111111] text-[#F9F9F7] font-bold'
                      : 'bg-[#F9F9F7] text-[#111111] hover:bg-[#E5E5E0]'
                  }`}
                >
                  <span className="text-[10px] font-bold tracking-wider">{title}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Integrated Actuator Controls Deck */}
          <div className="bg-white border border-[#111111] p-4 hard-shadow-hover flex flex-col gap-4">
            {/* 10-Slot Carousel Selector */}
            <ManualSlotSelector />

            {/* Bottom Actuation Button Strip */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#111111]">
              <div className="flex flex-wrap items-center gap-2.5">
                {/* Mode Selector */}
                <div className="flex border border-[#111111] bg-[#F9F9F7] text-xs font-mono">
                  <button
                    type="button"
                    onClick={() => setMode('AUTO')}
                    className={`px-3 py-1.5 font-bold uppercase tracking-wider transition-colors ${
                      mode === 'AUTO' ? 'bg-[#111111] text-[#F9F9F7]' : 'text-[#111111] hover:bg-[#E5E5E0]'
                    }`}
                  >
                    AUTO
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('MANUAL')}
                    className={`px-3 py-1.5 font-bold uppercase tracking-wider transition-colors border-l border-[#111111] ${
                      mode === 'MANUAL' ? 'bg-[#111111] text-[#F9F9F7]' : 'text-[#111111] hover:bg-[#E5E5E0]'
                    }`}
                  >
                    MANUAL
                  </button>
                </div>

                {/* Engine Run / Pause */}
                <button
                  type="button"
                  onClick={isRunning ? stopEngine : startEngine}
                  disabled={emergencyStopActive}
                  className="px-3 py-1.5 border border-[#111111] bg-white hover:bg-[#111111] hover:text-[#F9F9F7] text-xs font-mono font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 disabled:opacity-40"
                >
                  {isRunning ? <><Pause size={13} /> PAUSE</> : <><Play size={13} /> RUN</>}
                </button>

                {/* Stepper Jog Buttons */}
                <div className="flex border border-[#111111] text-xs font-mono">
                  <button
                    type="button"
                    onClick={rotateLeft}
                    disabled={emergencyStopActive || isDispensing}
                    className="px-2.5 py-1.5 font-bold flex items-center gap-1 bg-white hover:bg-[#111111] hover:text-white transition-colors disabled:opacity-40"
                    title="Rotate Counter-Clockwise 36°"
                  >
                    <ChevronLeft size={13} /> CCW
                  </button>
                  <button
                    type="button"
                    onClick={rotateRight}
                    disabled={emergencyStopActive || isDispensing}
                    className="px-2.5 py-1.5 font-bold flex items-center gap-1 bg-white border-l border-[#111111] hover:bg-[#111111] hover:text-white transition-colors disabled:opacity-40"
                    title="Rotate Clockwise 36°"
                  >
                    CW <ChevronRight size={13} />
                  </button>
                </div>

                {/* Home Zero */}
                <button
                  type="button"
                  onClick={() => homeDisc()}
                  disabled={emergencyStopActive || isDispensing}
                  className="px-2.5 py-1.5 border border-[#111111] bg-white hover:bg-[#111111] hover:text-[#F9F9F7] text-xs font-mono font-bold uppercase tracking-wider transition-all flex items-center gap-1 disabled:opacity-40"
                  title="Return to Hall Sensor Zero"
                >
                  <Home size={13} /> ZERO
                </button>

                {/* Primary Dispense Dose Action */}
                <button
                  type="button"
                  onClick={handleDispense}
                  disabled={!canDispense}
                  className="px-4 py-1.5 border border-[#111111] bg-[#111111] text-[#F9F9F7] hover:bg-white hover:text-[#111111] text-xs font-mono font-bold uppercase tracking-widest transition-all flex items-center gap-1.5 disabled:opacity-40"
                  title={canDispense ? 'Dispense tablet from active slot' : 'Current slot empty or cycle in progress'}
                >
                  <Zap size={13} className={isDispensing ? 'text-[#CC0000] animate-pulse' : ''} />
                  <span>DISPENSE DOSE</span>
                </button>
              </div>

              {/* Emergency Stop Right */}
              <div>
                <EmergencyStop />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Tabbed Engineering Inspection Deck (1 Col) */}
        <div className="lg:col-span-1 flex flex-col border border-[#111111] bg-white hard-shadow-hover min-w-0">
          {/* Deck Tab Switcher */}
          <div className="grid grid-cols-4 border-b border-[#111111] bg-[#F9F9F7] text-xs font-mono shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('sequence')}
              className={`py-2 px-1 text-center font-bold uppercase tracking-wider flex items-center justify-center gap-1 border-r border-[#111111] transition-colors ${
                activeTab === 'sequence'
                  ? 'bg-[#111111] text-[#F9F9F7]'
                  : 'text-[#111111] hover:bg-[#E5E5E0]'
              }`}
              title="Dispense Sequence Ledger"
            >
              <ListOrdered size={12} />
              <span className="truncate">SEQ</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('specs')}
              className={`py-2 px-1 text-center font-bold uppercase tracking-wider flex items-center justify-center gap-1 border-r border-[#111111] transition-colors ${
                activeTab === 'specs'
                  ? 'bg-[#111111] text-[#F9F9F7]'
                  : 'text-[#111111] hover:bg-[#E5E5E0]'
              }`}
              title="Mechanical Specifications"
            >
              <FileText size={12} />
              <span className="truncate">SPECS</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('faults')}
              className={`py-2 px-1 text-center font-bold uppercase tracking-wider flex items-center justify-center gap-1 border-r border-[#111111] transition-colors ${
                activeTab === 'faults'
                  ? 'bg-[#111111] text-[#F9F9F7]'
                  : 'text-[#111111] hover:bg-[#E5E5E0]'
              }`}
              title="Hardware Hazard Injector"
            >
              <AlertTriangle size={12} />
              <span className="truncate">HAZARDS</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('chronicle')}
              className={`py-2 px-1 text-center font-bold uppercase tracking-wider flex items-center justify-center gap-1 transition-colors ${
                activeTab === 'chronicle'
                  ? 'bg-[#111111] text-[#F9F9F7]'
                  : 'text-[#111111] hover:bg-[#E5E5E0]'
              }`}
              title="System Event Log"
            >
              <History size={12} />
              <span className="truncate">LOG</span>
            </button>
          </div>

          {/* Deck Tab Content Area */}
          <div className="p-3.5 space-y-4">
            {activeTab === 'sequence' && (
              <div className="space-y-4">
                {/* Actuator Register Status */}
                <div className="border border-[#111111] p-3.5 bg-[#F9F9F7]">
                  <div className="flex items-center justify-between border-b border-[#111111] pb-1.5 mb-2.5">
                    <span className="font-serif font-bold text-xs uppercase tracking-widest text-[#111111]">
                      ACTUATOR REGISTER
                    </span>
                    <span className="font-mono text-[10px] text-[#737373]">TELEMETRY</span>
                  </div>

                  <div className="space-y-1.5 text-xs font-mono">
                    {[
                      { label: 'STATE', value: systemState },
                      { label: 'POSITION', value: `SLOT ${motor.currentSlot}` },
                      { label: 'TARGET', value: `SLOT ${motor.targetSlot}` },
                      { label: 'STEPPER', value: motor.state },
                      { label: 'DIRECTION', value: motor.direction },
                      { label: 'ANGLE', value: `${motor.currentAngle.toFixed(1)}°` },
                    ].map(({ label, value }) => (
                      <div key={label} className="flex justify-between items-baseline border-b border-dashed border-[#E5E5E0] pb-0.5">
                        <span className="text-[#737373] text-[11px] uppercase">{label}</span>
                        <span className="font-bold text-[#111111]">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Mechanical Dispensing Sequence Steps */}
                <div className="border border-[#111111] p-3.5 bg-white">
                  <div className="flex items-center justify-between border-b border-[#111111] pb-1.5 mb-2.5">
                    <div className="flex items-center gap-1.5">
                      <Zap size={13} className={isDispensing ? 'text-[#CC0000] animate-pulse' : 'text-[#111111]'} />
                      <span className="font-serif font-bold text-xs uppercase tracking-widest text-[#111111]">
                        {isDispensing ? `DISPENSING S0${activeDispenseSlot}` : 'SEQUENCE AUDIT'}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] text-[#737373]">6-PHASE CYCLE</span>
                  </div>

                  <div className="space-y-1.5 text-xs font-mono">
                    {dispenseSteps.length === 0 ? (
                      <div className="text-xs font-serif italic text-[#737373] py-6 text-center">
                        Awaiting dispense cycle trigger
                      </div>
                    ) : (
                      dispenseSteps.map((step) => (
                        <div
                          key={step.step}
                          className={`flex gap-2 text-[11px] p-1.5 border transition-all ${
                            step.status === 'DONE'
                              ? 'bg-white text-[#111111] border-[#E5E5E0]'
                              : step.status === 'IN_PROGRESS'
                              ? 'bg-[#111111] text-[#F9F9F7] border-[#111111] font-bold'
                              : step.status === 'FAILED'
                              ? 'bg-[#CC0000] text-white border-[#CC0000]'
                              : 'text-[#A3A3A3] border-transparent'
                          }`}
                        >
                          <span className="w-4 shrink-0 font-bold">{step.step}.</span>
                          <span className="flex-1 leading-tight">{step.description}</span>
                          <span className="text-[9px] uppercase font-bold shrink-0">
                            {step.status === 'DONE' ? '✓' : step.status === 'IN_PROGRESS' ? 'RUN' : ''}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'specs' && (
              <div className="space-y-3">
                <CadSpecsCard />
              </div>
            )}

            {activeTab === 'faults' && (
              <div className="space-y-3">
                <FaultInjector />
              </div>
            )}

            {activeTab === 'chronicle' && (
              <div className="min-h-[380px]">
                <TimelinePanel />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

