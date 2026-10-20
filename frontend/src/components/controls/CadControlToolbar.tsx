import { useSimulationStore } from '../../stores/simulationStore';
import { Layers, Eye, Pill, Play, ChevronRight } from 'lucide-react';

export function CadControlToolbar() {
  const dispenserType = useSimulationStore((s) => s.dispenserType);
  const explodedView = useSimulationStore((s) => s.explodedView);
  const cutawayView = useSimulationStore((s) => s.cutawayView);
  const activeSequenceStep = useSimulationStore((s) => s.activeSequenceStep);

  const setDispenserType = useSimulationStore((s) => s.setDispenserType);
  const setExplodedView = useSimulationStore((s) => s.setExplodedView);
  const setCutawayView = useSimulationStore((s) => s.setCutawayView);
  const setActiveSequenceStep = useSimulationStore((s) => s.setActiveSequenceStep);

  const sequenceDescriptions = [
    '1. Pocket in filling position (under storage column)',
    '2. Single tablet enters single pocket under gravity',
    '3. Stepper motor steps carousel 36° forward',
    '4. Pocket aligns with exit gravity channel',
    '5. Unit falls through 12mm outlet aperture',
    '6. Verified single dose seated in dispensing tray',
  ];

  return (
    <div className="bg-white border-2 border-black p-4 flex flex-col gap-3.5 select-none shadow-none">
      {/* Top row: Mode selectors & Exploded view */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
        {/* Dispenser Item Mechanism Selector */}
        <div className="flex items-center gap-2">
          <Pill size={14} strokeWidth={1.5} className="text-black" />
          <span className="font-bold uppercase tracking-wider text-[#525252]">
            GEOMETRY:
          </span>
          <div className="flex border-2 border-black bg-white">
            <button
              onClick={() => setDispenserType('TABLET')}
              className={`px-3 py-1 font-bold uppercase tracking-wider transition-colors duration-100 ${
                dispenserType === 'TABLET'
                  ? 'bg-black text-white'
                  : 'text-black hover:bg-black hover:text-white'
              }`}
            >
              TABLET (10MM)
            </button>
            <button
              onClick={() => setDispenserType('CAPSULE')}
              className={`px-3 py-1 font-bold uppercase tracking-wider transition-colors duration-100 border-l-2 border-black ${
                dispenserType === 'CAPSULE'
                  ? 'bg-black text-white'
                  : 'text-black hover:bg-black hover:text-white'
              }`}
            >
              CAPSULE (8MM)
            </button>
          </div>
        </div>

        {/* Exploded View Slider */}
        <div className="flex items-center gap-2">
          <Layers size={14} strokeWidth={1.5} className="text-black" />
          <span className="font-bold uppercase tracking-wider text-[#525252]">
            EXPLODED VIEW:
          </span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={explodedView}
            onChange={(e) => setExplodedView(parseFloat(e.target.value))}
            className="w-24 accent-black cursor-pointer"
          />
          <span className="text-black font-bold w-12 text-right">
            {Math.round(explodedView * 100)}%
          </span>
        </div>

        {/* Cross-Section Cutaway Toggle */}
        <button
          onClick={() => setCutawayView(!cutawayView)}
          className={`flex items-center gap-2 px-3.5 py-1.5 border-2 border-black font-mono text-xs font-bold uppercase tracking-wider transition-colors duration-100 ${
            cutawayView
              ? 'bg-black text-white'
              : 'bg-white text-black hover:bg-black hover:text-white'
          }`}
        >
          <Eye size={13} strokeWidth={1.5} />
          <span>CROSS-SECTION (A-A)</span>
        </button>
      </div>

      {/* Bottom row: 6-Step Working Sequence Controller */}
      <div className="border-t-2 border-black pt-3 flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <div className="flex items-center gap-2 text-black font-bold uppercase tracking-wider">
            <Play size={12} strokeWidth={1.5} className="text-black" />
            <span>OPERATING PRINCIPLE (FIG. 1.3):</span>
          </div>
          <span className="text-xs font-mono font-bold text-white bg-black border border-black px-3 py-0.5">
            {sequenceDescriptions[activeSequenceStep - 1]}
          </span>
        </div>

        {/* 6 Step Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-6 border-2 border-black bg-white">
          {Array.from({ length: 6 }).map((_, idx) => {
            const stepNum = idx + 1;
            const isActive = activeSequenceStep === stepNum;
            return (
              <button
                key={stepNum}
                onClick={() => setActiveSequenceStep(stepNum)}
                className={`py-2 px-2 text-center text-xs font-mono uppercase tracking-wider transition-colors duration-100 flex items-center justify-center gap-1 border-r border-black last:border-r-0 ${
                  isActive
                    ? 'bg-black text-white font-bold'
                    : 'bg-transparent text-black hover:bg-black hover:text-white'
                }`}
              >
                <span>STEP {stepNum}</span>
                {isActive && <ChevronRight size={12} strokeWidth={2} className="text-white" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
