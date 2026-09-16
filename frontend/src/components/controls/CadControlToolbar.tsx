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
    <div className="bg-white border border-[#111111] p-3.5 flex flex-col gap-3 select-none">
      {/* Top row: Mode selectors & Exploded view */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
        {/* Dispenser Item Mechanism Selector */}
        <div className="flex items-center gap-2">
          <Pill size={14} className="text-[#111111]" />
          <span className="font-bold uppercase tracking-wider text-[#737373]">
            GEOMETRY:
          </span>
          <div className="flex border border-[#111111] bg-[#F9F9F7]">
            <button
              onClick={() => setDispenserType('TABLET')}
              className={`px-3 py-1 font-bold uppercase tracking-wider transition-colors ${
                dispenserType === 'TABLET'
                  ? 'bg-[#111111] text-[#F9F9F7]'
                  : 'text-[#111111] hover:bg-[#E5E5E0]'
              }`}
            >
              TABLET (10MM)
            </button>
            <button
              onClick={() => setDispenserType('CAPSULE')}
              className={`px-3 py-1 font-bold uppercase tracking-wider transition-colors border-l border-[#111111] ${
                dispenserType === 'CAPSULE'
                  ? 'bg-[#111111] text-[#F9F9F7]'
                  : 'text-[#111111] hover:bg-[#E5E5E0]'
              }`}
            >
              CAPSULE (8MM)
            </button>
          </div>
        </div>

        {/* Exploded View Slider */}
        <div className="flex items-center gap-2">
          <Layers size={14} className="text-[#111111]" />
          <span className="font-bold uppercase tracking-wider text-[#737373]">
            EXPLODED VIEW:
          </span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={explodedView}
            onChange={(e) => setExplodedView(parseFloat(e.target.value))}
            className="w-24 accent-[#111111] cursor-pointer"
          />
          <span className="text-[#111111] font-bold w-10 text-right">
            {Math.round(explodedView * 100)}%
          </span>
        </div>

        {/* Cross-Section Cutaway Toggle */}
        <button
          onClick={() => setCutawayView(!cutawayView)}
          className={`flex items-center gap-1.5 px-3 py-1.5 border border-[#111111] font-mono text-xs font-bold uppercase tracking-wider transition-all ${
            cutawayView
              ? 'bg-[#111111] text-white'
              : 'bg-white text-[#111111] hover:bg-[#F5F5F5]'
          }`}
        >
          <Eye size={13} />
          <span>CROSS-SECTION (A-A)</span>
        </button>
      </div>

      {/* Bottom row: 6-Step Working Sequence Controller */}
      <div className="border-t border-[#111111] pt-2.5 flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <div className="flex items-center gap-1.5 text-[#111111] font-bold uppercase tracking-wider">
            <Play size={12} className="text-[#CC0000]" />
            <span>OPERATING PRINCIPLE (FIG. 1.3):</span>
          </div>
          <span className="text-xs font-mono font-bold text-[#111111] border border-[#111111] bg-[#F9F9F7] px-2.5 py-0.5">
            {sequenceDescriptions[activeSequenceStep - 1]}
          </span>
        </div>

        {/* 6 Step Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-6 border border-[#111111] bg-white">
          {Array.from({ length: 6 }).map((_, idx) => {
            const stepNum = idx + 1;
            const isActive = activeSequenceStep === stepNum;
            return (
              <button
                key={stepNum}
                onClick={() => setActiveSequenceStep(stepNum)}
                className={`py-1.5 px-2 text-center text-xs font-mono uppercase tracking-wider transition-all flex items-center justify-center gap-1 border-r border-[#111111] last:border-r-0 ${
                  isActive
                    ? 'bg-[#111111] text-[#F9F9F7] font-bold'
                    : 'bg-transparent text-[#111111] hover:bg-[#F5F5F5]'
                }`}
              >
                <span>STEP {stepNum}</span>
                {isActive && <ChevronRight size={12} className="text-[#CC0000]" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
