import { useSimulationStore } from '../../stores/simulationStore';
import { Settings } from 'lucide-react';

export function CadSpecsCard() {
  const dispenserType = useSimulationStore((s) => s.dispenserType);

  const isCapsule = dispenserType === 'CAPSULE';

  return (
    <div className="panel-card flex flex-col gap-2 font-mono text-xs">
      <div className="flex items-center justify-between border-b border-panel-700 pb-1.5">
        <div className="flex items-center gap-1.5 text-blue-400 font-bold">
          <Settings size={13} />
          <span>CAD SPECS (120mm)</span>
        </div>
        <span className="text-[10px] text-slate-400 bg-panel-900 px-1.5 py-0.5 rounded border border-panel-700">
          3D PRINTABLE
        </span>
      </div>

      <div className="space-y-1 text-slate-300">
        <div className="flex justify-between">
          <span className="text-slate-500">DISC DIA:</span>
          <span className="text-slate-200">120 mm</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">COMPARTMENTS:</span>
          <span className="text-slate-200">10 (36°/step)</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">COMPARTMENT Ø:</span>
          <span className="text-slate-200">9 mm</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">POCKET DIM:</span>
          <span className="text-amber-400 font-bold">
            10mm × {isCapsule ? '8mm' : '6mm'}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">OUTLET GATE:</span>
          <span className="text-green-400 font-bold">12 mm</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">ACTUATOR:</span>
          <span className="text-blue-300">NEMA 17 Stepper</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">MATERIAL:</span>
          <span className="text-purple-300">PLA / PETG / ABS</span>
        </div>
      </div>
    </div>
  );
}
