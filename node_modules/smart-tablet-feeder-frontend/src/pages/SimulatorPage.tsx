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
    <div className="space-y-6 pb-12 select-none">
      {/* Top Architectural Workbench Toolbar */}
      <div className="bg-white border-2 border-black p-5 flex flex-wrap items-center justify-between gap-4 shadow-none">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#525252] block">
            SECTION II • DIGITAL TWIN SIMULATOR
          </span>
          <h1 className="font-serif font-black text-2xl sm:text-3xl text-black tracking-tight uppercase">
            120mm Rotary Carousel Mechanism
          </h1>
        </div>

        {/* CAD Model Modifiers: Geometry, Exploded, Cutaway */}
        <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
          {/* Geometry Selector */}
          <div className="flex border-2 border-black bg-white">
            <button
              type="button"
              onClick={() => setDispenserType('TABLET')}
              className={`px-3 py-1.5 font-bold uppercase tracking-wider transition-colors duration-100 flex items-center gap-1.5 ${
                dispenserType === 'TABLET'
                  ? 'bg-black text-white'
                  : 'text-black hover:bg-black hover:text-white'
              }`}
            >
              <Pill size={12} strokeWidth={1.5} />
              <span>TABLET (10MM)</span>
            </button>
            <button
              type="button"
              onClick={() => setDispenserType('CAPSULE')}
              className={`px-3 py-1.5 font-bold uppercase tracking-wider transition-colors duration-100 border-l-2 border-black flex items-center gap-1.5 ${
                dispenserType === 'CAPSULE'
                  ? 'bg-black text-white'
                  : 'text-black hover:bg-black hover:text-white'
              }`}
            >
              <Pill size={12} strokeWidth={1.5} />
              <span>CAPSULE (8MM)</span>
            </button>
          </div>

          {/* Exploded View Slider */}
          <div className="flex items-center gap-2 border-2 border-black bg-white px-3 py-1.5">
            <Layers size={13} strokeWidth={1.5} className="text-black" />
            <span className="font-bold text-[10px] text-[#525252]">EXPLODED:</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={explodedView}
              onChange={(e) => setExplodedView(parseFloat(e.target.value))}
              className="w-16 sm:w-24 accent-black cursor-pointer"
            />
            <span className="font-bold text-xs text-black w-8 text-right">
              {Math.round(explodedView * 100)}%
            </span>
          </div>

          {/* Cutaway Toggle */}
          <button
            type="button"
            onClick={() => setCutawayView(!cutawayView)}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 border-2 border-black font-mono text-xs font-bold uppercase tracking-wider transition-colors duration-100 ${
              cutawayView
                ? 'bg-black text-white'
                : 'bg-white text-black hover:bg-black hover:text-white'
            }`}
          >
            <Eye size={13} strokeWidth={1.5} />
            <span>CROSS-SECTION</span>
          </button>
        </div>
      </div>

      {/* Main Grid: 2 Cols Left for 3D Viewport & Controls, 1 Col Right for Inspection Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: 3D Viewport + Integrated Actuator Controls (2 Cols) */}
        <div className="lg:col-span-2 flex flex-col gap-6 min-w-0">
          {/* 3D CAD Viewport */}
          <div className="border-2 border-black bg-white overflow-hidden relative h-[440px] lg:h-[480px] flex flex-col">
            {/* Viewport Caption Bar */}
            <div className="flex items-center justify-between border-b-2 border-black px-4 py-2 bg-white text-xs font-mono select-none shrink-0">
              <div className="flex items-center gap-2 text-black font-black uppercase">
                <Compass size={14} strokeWidth={1.5} />
                <span>FIG. 2.1: 3D DIGITAL TWIN ROTOR SCHEMATIC</span>
              </div>
              <div className="flex items-center gap-3 text-[10px] text-[#525252] font-bold uppercase">
                <span>SLOT: {motor.currentSlot}</span>
                <span>ANGLE: {motor.currentAngle.toFixed(1)}°</span>
                <span className="hidden sm:inline">STATE: {motor.state}</span>
              </div>
            </div>

            {/* 3D Canvas Scene */}
            <div className="flex-1 min-h-0 relative overflow-hidden">
              <DiscScene />
            </div>
          </div>

          {/* 6-Phase Operating Working Sequence Strip */}
          <div className="bg-white border-2 border-black p-4 flex flex-col gap-3 select-none">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <div className="flex items-center gap-2">
                <Play size={13} strokeWidth={1.5} className="text-black" />
                <span className="font-serif font-black text-xs uppercase tracking-widest text-black">
                  WORKING SEQUENCE • SINGLE DOSE KINEMATICS (FIG. 1.3)
                </span>
              </div>
              <span className="text-[10px] font-mono text-white bg-black border border-black px-3 py-0.5 font-bold">
                {sequenceDescriptions[activeSequenceStep - 1]}
              </span>
            </div>

            {/* Step 1 to 6 Scrub Buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-6 border-2 border-black bg-white text-xs font-mono">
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
                  className={`py-2.5 px-2 text-center transition-colors duration-100 border-r border-black last:border-r-0 flex flex-col items-center justify-center gap-0.5 ${
                    activeSequenceStep === step
                      ? 'bg-black text-white font-bold'
                      : 'bg-white text-black hover:bg-black hover:text-white'
                  }`}
                >
                  <span className="text-[10px] font-bold tracking-wider">{title}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Integrated Actuator Controls Deck */}
          <div className="bg-white border-2 border-black p-5 flex flex-col gap-5">
            {/* 10-Slot Carousel Selector */}
            <ManualSlotSelector />

            {/* Bottom Actuation Button Strip */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t-2 border-black">
              <div className="flex flex-wrap items-center gap-3">
                {/* Mode Selector */}
                <div className="flex border-2 border-black bg-white text-xs font-mono">
                  <button
                    type="button"
                    onClick={() => setMode('AUTO')}
                    className={`px-3.5 py-2 font-bold uppercase tracking-wider transition-colors duration-100 ${
                      mode === 'AUTO' ? 'bg-black text-white' : 'text-black hover:bg-black hover:text-white'
                    }`}
                  >
                    AUTO
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('MANUAL')}
                    className={`px-3.5 py-2 font-bold uppercase tracking-wider transition-colors duration-100 border-l-2 border-black ${
                      mode === 'MANUAL' ? 'bg-black text-white' : 'text-black hover:bg-black hover:text-white'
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
                  className="px-3.5 py-2 border-2 border-black bg-white hover:bg-black hover:text-white text-xs font-mono font-bold uppercase tracking-wider transition-colors duration-100 flex items-center gap-1.5 disabled:opacity-30"
                >
                  {isRunning ? <><Pause size={13} strokeWidth={1.5} /> PAUSE</> : <><Play size={13} strokeWidth={1.5} /> RUN</>}
                </button>

                {/* Stepper Jog Buttons */}
                <div className="flex border-2 border-black text-xs font-mono">
                  <button
                    type="button"
                    onClick={rotateLeft}
                    disabled={emergencyStopActive || isDispensing}
                    className="px-3 py-2 font-bold flex items-center gap-1 bg-white hover:bg-black hover:text-white transition-colors duration-100 disabled:opacity-30"
                    title="Rotate Counter-Clockwise 36°"
                  >
                    <ChevronLeft size={13} strokeWidth={1.5} /> CCW
                  </button>
                  <button
                    type="button"
                    onClick={rotateRight}
                    disabled={emergencyStopActive || isDispensing}
                    className="px-3 py-2 font-bold flex items-center gap-1 bg-white border-l-2 border-black hover:bg-black hover:text-white transition-colors duration-100 disabled:opacity-30"
                    title="Rotate Clockwise 36°"
                  >
                    CW <ChevronRight size={13} strokeWidth={1.5} />
                  </button>
                </div>

                {/* Home Zero */}
                <button
                  type="button"
                  onClick={() => homeDisc()}
                  disabled={emergencyStopActive || isDispensing}
                  className="px-3 py-2 border-2 border-black bg-white hover:bg-black hover:text-white text-xs font-mono font-bold uppercase tracking-wider transition-colors duration-100 flex items-center gap-1 disabled:opacity-30"
                  title="Return to Hall Sensor Zero"
                >
                  <Home size={13} strokeWidth={1.5} /> ZERO
                </button>

                {/* Primary Dispense Dose Action */}
                <button
                  type="button"
                  onClick={handleDispense}
                  disabled={!canDispense}
                  className="btn-primary"
                  title={canDispense ? 'Dispense tablet from active slot' : 'Current slot empty or cycle in progress'}
                >
                  <Zap size={13} strokeWidth={1.5} />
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
        <div className="lg:col-span-1 flex flex-col border-2 border-black bg-white min-w-0">
          {/* Deck Tab Switcher */}
          <div className="grid grid-cols-4 border-b-2 border-black bg-white text-xs font-mono shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('sequence')}
              className={`py-2.5 px-1 text-center font-bold uppercase tracking-wider flex items-center justify-center gap-1 border-r border-black transition-colors duration-100 ${
                activeTab === 'sequence'
                  ? 'bg-black text-white'
                  : 'text-black hover:bg-black hover:text-white'
              }`}
              title="Dispense Sequence Ledger"
            >
              <ListOrdered size={12} strokeWidth={1.5} />
              <span className="truncate">SEQ</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('specs')}
              className={`py-2.5 px-1 text-center font-bold uppercase tracking-wider flex items-center justify-center gap-1 border-r border-black transition-colors duration-100 ${
                activeTab === 'specs'
                  ? 'bg-black text-white'
                  : 'text-black hover:bg-black hover:text-white'
              }`}
              title="Mechanical Specifications"
            >
              <FileText size={12} strokeWidth={1.5} />
              <span className="truncate">SPECS</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('faults')}
              className={`py-2.5 px-1 text-center font-bold uppercase tracking-wider flex items-center justify-center gap-1 border-r border-black transition-colors duration-100 ${
                activeTab === 'faults'
                  ? 'bg-black text-white'
                  : 'text-black hover:bg-black hover:text-white'
              }`}
              title="Hardware Hazard Injector"
            >
              <AlertTriangle size={12} strokeWidth={1.5} />
              <span className="truncate">HAZARDS</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('chronicle')}
              className={`py-2.5 px-1 text-center font-bold uppercase tracking-wider flex items-center justify-center gap-1 transition-colors duration-100 ${
                activeTab === 'chronicle'
                  ? 'bg-black text-white'
                  : 'text-black hover:bg-black hover:text-white'
              }`}
              title="System Event Log"
            >
              <History size={12} strokeWidth={1.5} />
              <span className="truncate">LOG</span>
            </button>
          </div>

          {/* Deck Tab Content Area */}
          <div className="p-4 space-y-4">
            {activeTab === 'sequence' && (
              <div className="space-y-4">
                {/* Actuator Register Status */}
                <div className="border-2 border-black p-4 bg-white">
                  <div className="flex items-center justify-between border-b-2 border-black pb-2 mb-3">
                    <span className="font-serif font-black text-xs uppercase tracking-widest text-black">
                      ACTUATOR REGISTER
                    </span>
                    <span className="font-mono text-[10px] text-[#525252] font-bold">TELEMETRY</span>
                  </div>

                  <div className="space-y-2 text-xs font-mono">
                    {[
                      { label: 'STATE', value: systemState },
                      { label: 'POSITION', value: `SLOT ${motor.currentSlot}` },
                      { label: 'TARGET', value: `SLOT ${motor.targetSlot}` },
                      { label: 'STEPPER', value: motor.state },
                      { label: 'DIRECTION', value: motor.direction },
                      { label: 'ANGLE', value: `${motor.currentAngle.toFixed(1)}°` },
                    ].map(({ label, value }) => (
                      <div key={label} className="flex justify-between items-baseline border-b border-[#E5E5E5] pb-1">
                        <span className="text-[#525252] text-[11px] uppercase">{label}</span>
                        <span className="font-bold text-black">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Mechanical Dispensing Sequence Steps */}
                <div className="border-2 border-black p-4 bg-white">
                  <div className="flex items-center justify-between border-b-2 border-black pb-2 mb-3">
                    <div className="flex items-center gap-1.5">
                      <Zap size={14} strokeWidth={1.5} className="text-black" />
                      <span className="font-serif font-black text-xs uppercase tracking-widest text-black">
                        {isDispensing ? `DISPENSING S0${activeDispenseSlot}` : 'SEQUENCE AUDIT'}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] text-[#525252] font-bold">6-PHASE CYCLE</span>
                  </div>

                  <div className="space-y-2 text-xs font-mono">
                    {dispenseSteps.length === 0 ? (
                      <div className="text-xs font-serif italic text-[#525252] py-6 text-center">
                        Awaiting dispense cycle trigger
                      </div>
                    ) : (
                      dispenseSteps.map((step) => (
                        <div
                          key={step.step}
                          className={`flex gap-2 text-xs p-2 border transition-colors duration-100 ${
                            step.status === 'DONE'
                              ? 'bg-white text-black border-[#E5E5E5]'
                              : step.status === 'IN_PROGRESS'
                              ? 'bg-black text-white border-black font-bold'
                              : step.status === 'FAILED'
                              ? 'bg-black text-white border-black font-black underline'
                              : 'text-[#525252] border-transparent'
                          }`}
                        >
                          <span className="w-5 shrink-0 font-bold">{step.step}.</span>
                          <span className="flex-1 leading-tight">{step.description}</span>
                          <span className="text-[10px] uppercase font-bold shrink-0">
                            {step.status === 'DONE' ? '[✓]' : step.status === 'IN_PROGRESS' ? '[RUN]' : ''}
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
              <div className="min-h-[400px]">
                <TimelinePanel />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
