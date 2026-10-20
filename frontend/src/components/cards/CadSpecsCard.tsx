import { useSimulationStore } from '../../stores/simulationStore';
import { Compass } from 'lucide-react';

export function CadSpecsCard() {
  const dispenserType = useSimulationStore((s) => s.dispenserType);
  const isCapsule = dispenserType === 'CAPSULE';

  return (
    <div className="bg-white border-2 border-black p-5 flex flex-col gap-3 select-none">
      {/* Header */}
      <div className="flex items-center justify-between border-b-2 border-black pb-2.5">
        <div className="flex items-center gap-2">
          <Compass size={15} strokeWidth={1.5} className="text-black" />
          <span className="font-serif font-black text-xs uppercase tracking-widest text-black">
            BLUEPRINT SPECIFICATION: 120MM
          </span>
        </div>
        <span className="text-[9px] font-mono font-bold tracking-widest uppercase border border-black px-2 py-0.5 bg-black text-white">
          PLA / PETG
        </span>
      </div>

      {/* Specifications Ledger */}
      <div className="space-y-2 text-xs font-mono">
        <div className="flex justify-between items-baseline border-b border-[#E5E5E5] pb-1.5">
          <span className="text-[#525252]">DISC DIAMETER</span>
          <span className="font-bold text-black">120.0 mm (10 Comp. • 36°)</span>
        </div>
        <div className="flex justify-between items-baseline border-b border-[#E5E5E5] pb-1.5">
          <span className="text-[#525252]">COMPARTMENT Ø</span>
          <span className="font-bold text-black">9.0 mm Opening</span>
        </div>
        <div className="flex justify-between items-baseline border-b border-[#E5E5E5] pb-1.5">
          <span className="text-[#525252]">SINGLE POCKET</span>
          <span className="font-bold text-black">
            10mm W × {isCapsule ? '8mm' : '6mm'} D (14mm Bevel)
          </span>
        </div>
        <div className="flex justify-between items-baseline border-b border-[#E5E5E5] pb-1.5">
          <span className="text-[#525252]">OUTLET GATE</span>
          <span className="font-bold text-black">12.0 mm (Narrow Anti-Dual)</span>
        </div>
        <div className="flex justify-between items-baseline border-b border-[#E5E5E5] pb-1.5">
          <span className="text-[#525252]">COLLECTION TRAY</span>
          <span className="font-bold text-black">24.0 mm Width (Slide Drawer)</span>
        </div>
        <div className="flex justify-between items-baseline border-b border-[#E5E5E5] pb-1.5">
          <span className="text-[#525252]">DRIVE ACTUATOR</span>
          <span className="font-bold text-black">NEMA 17 Stepper (1.8°/Step)</span>
        </div>
        <div className="flex justify-between items-baseline border-b border-[#E5E5E5] pb-1.5">
          <span className="text-[#525252]">HUB BEARING</span>
          <span className="font-bold text-black">608ZZ Ball Bearing</span>
        </div>
        <div className="flex justify-between items-baseline border-b border-[#E5E5E5] pb-1.5">
          <span className="text-[#525252]">PRINT SETTINGS</span>
          <span className="font-bold text-black">0.2mm • 35% Infill • 3 Walls</span>
        </div>
        <div className="flex justify-between items-baseline pt-0.5">
          <span className="text-[#525252]">TOLERANCE FIT</span>
          <span className="font-bold text-black">± 0.20 mm (Clearance Fit)</span>
        </div>
      </div>
    </div>
  );
}
