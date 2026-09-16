import { useSimulationStore } from '../../stores/simulationStore';
import { Compass } from 'lucide-react';

export function CadSpecsCard() {
  const dispenserType = useSimulationStore((s) => s.dispenserType);
  const isCapsule = dispenserType === 'CAPSULE';

  return (
    <div className="bg-white border border-[#111111] p-4 flex flex-col gap-2.5 select-none hard-shadow-hover">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#111111] pb-2">
        <div className="flex items-center gap-2">
          <Compass size={14} className="text-[#111111]" />
          <span className="font-serif font-bold text-xs uppercase tracking-widest text-[#111111]">
            BLUEPRINT SPEC: 120MM
          </span>
        </div>
        <span className="text-[10px] font-mono font-bold text-[#111111] border border-[#111111] px-1.5 py-0.2 bg-[#F9F9F7]">
          PLA / PETG
        </span>
      </div>

      {/* Specifications Ledger */}
      <div className="space-y-1.5 text-xs font-mono">
        <div className="flex justify-between items-baseline border-b border-dashed border-[#E5E5E0] pb-1">
          <span className="text-[#737373]">DISC DIAMETER</span>
          <span className="font-bold text-[#111111]">120.0 mm</span>
        </div>
        <div className="flex justify-between items-baseline border-b border-dashed border-[#E5E5E0] pb-1">
          <span className="text-[#737373]">RADIAL SLOTS</span>
          <span className="font-bold text-[#111111]">10 (36° / Step)</span>
        </div>
        <div className="flex justify-between items-baseline border-b border-dashed border-[#E5E5E0] pb-1">
          <span className="text-[#737373]">COMPARTMENT Ø</span>
          <span className="font-bold text-[#111111]">9.0 mm</span>
        </div>
        <div className="flex justify-between items-baseline border-b border-dashed border-[#E5E5E0] pb-1">
          <span className="text-[#737373]">POCKET GEOMETRY</span>
          <span className="font-bold text-[#111111]">10mm × {isCapsule ? '8mm' : '6mm'}</span>
        </div>
        <div className="flex justify-between items-baseline border-b border-dashed border-[#E5E5E0] pb-1">
          <span className="text-[#737373]">DISPENSE OUTLET</span>
          <span className="font-bold text-[#111111]">12.0 mm (Gravity)</span>
        </div>
        <div className="flex justify-between items-baseline border-b border-dashed border-[#E5E5E0] pb-1">
          <span className="text-[#737373]">ACTUATOR MOTOR</span>
          <span className="font-bold text-[#111111]">NEMA 17 Stepper</span>
        </div>
        <div className="flex justify-between items-baseline">
          <span className="text-[#737373]">TOLERANCE FIT</span>
          <span className="font-bold text-[#111111]">± 0.20 mm</span>
        </div>
      </div>
    </div>
  );
}
