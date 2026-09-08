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
    '1. Pocket in filling position (under compartment)',
    '2. One tablet/capsule enters single pocket',
    '3. Stepper motor rotates disc 36°',
    '4. Single pocket aligns with outlet gate',
    '5. Item falls through outlet gate',
    '6. Item collected in bottom tray',
  ];

  return (
    <div className="bg-panel-800 border border-panel-600 rounded-lg p-3 flex flex-col gap-2.5">
      {/* Top row: Mode selectors & Exploded view */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
        {/* Dispenser Item Mechanism Selector */}
        <div className="flex items-center gap-1.5">
          <Pill size={14} className="text-blue-400" />
          <span className="text-slate-400 font-semibold uppercase">Mechanism:</span>
          <div className="flex rounded bg-panel-900 p-0.5 border border-panel-700">
            <button
              onClick={() => setDispenserType('TABLET')}
              className={`px-2.5 py-1 rounded transition-colors ${
                dispenserType === 'TABLET'
                  ? 'bg-blue-600 text-white font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Tablet (10mm)
            </button>
            <button
              onClick={() => setDispenserType('CAPSULE')}
              className={`px-2.5 py-1 rounded transition-colors ${
                dispenserType === 'CAPSULE'
                  ? 'bg-blue-600 text-white font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Capsule (8mm)
            </button>
          </div>
        </div>

        {/* Exploded View Slider */}
        <div className="flex items-center gap-2">
          <Layers size={14} className="text-purple-400" />
          <span className="text-slate-400 font-semibold uppercase">Exploded View:</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={explodedView}
            onChange={(e) => setExplodedView(parseFloat(e.target.value))}
            className="w-28 accent-purple-500 cursor-pointer"
          />
          <span className="text-purple-300 w-8 text-right font-bold">
            {Math.round(explodedView * 100)}%
          </span>
        </div>

        {/* Cross-Section Cutaway Toggle */}
        <button
          onClick={() => setCutawayView(!cutawayView)}
          className={`flex items-center gap-1.5 px-3 py-1 rounded border font-semibold transition-all ${
            cutawayView
              ? 'bg-amber-600/30 border-amber-500 text-amber-300'
              : 'bg-panel-900 border-panel-700 text-slate-400 hover:text-slate-200'
          }`}
        >
          <Eye size={13} />
          <span>Cross-Section (A-A)</span>
        </button>
      </div>

      {/* Bottom row: 6-Step Working Sequence Interactive Step Controller */}
      <div className="border-t border-panel-700 pt-2 flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 text-slate-300 font-mono font-medium">
            <Play size={12} className="text-green-400" />
            <span>Working Sequence (Blueprint Specs):</span>
          </div>
          <span className="text-xs font-mono text-green-400 bg-green-950/60 border border-green-800/60 px-2 py-0.5 rounded">
            {sequenceDescriptions[activeSequenceStep - 1]}
          </span>
        </div>

        {/* 6 Step Pills */}
        <div className="grid grid-cols-6 gap-1.5">
          {Array.from({ length: 6 }).map((_, idx) => {
            const stepNum = idx + 1;
            const isActive = activeSequenceStep === stepNum;
            return (
              <button
                key={stepNum}
                onClick={() => setActiveSequenceStep(stepNum)}
                className={`py-1 px-1.5 rounded text-center text-xs font-mono transition-all flex items-center justify-center gap-1 border ${
                  isActive
                    ? 'bg-green-600 border-green-400 text-white font-bold shadow'
                    : 'bg-panel-900 border-panel-700 text-slate-400 hover:text-slate-200 hover:border-slate-600'
                }`}
              >
                <span>Step {stepNum}</span>
                {isActive && <ChevronRight size={10} />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
