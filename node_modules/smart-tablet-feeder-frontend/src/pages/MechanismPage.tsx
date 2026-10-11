import { DiscScene } from '../components/3d/DiscScene';
import { CadControlToolbar } from '../components/controls/CadControlToolbar';
import { CadSpecsCard } from '../components/cards/CadSpecsCard';
import { Cpu, Layers, Eye, ShieldCheck, CheckCircle2, FileText } from 'lucide-react';

export function MechanismPage() {
  return (
    <div className="space-y-4 pb-8 select-none">
      {/* Header Document Banner */}
      <div className="bg-white border border-[#111111] p-5 hard-shadow-hover">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#111111] pb-2 mb-3">
          <div className="flex items-center gap-2">
            <FileText size={14} className="text-[#CC0000]" />
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#CC0000]">
              ENGINEERING REGISTER • SPECIFICATION DOC. NO. STF-120
            </span>
          </div>
          <div className="flex items-center gap-2 text-[10px] font-mono font-bold">
            <span className="border border-[#111111] px-2 py-0.5 bg-[#F9F9F7]">
              PLA / PETG / ABS
            </span>
            <span className="border border-[#111111] px-2 py-0.5 bg-[#111111] text-[#F9F9F7]">
              SINGLE-TABLET GUARANTEE
            </span>
          </div>
        </div>

        <h1 className="font-serif font-black text-2xl sm:text-3xl text-[#111111] tracking-tight">
          Rotary Disc Single-Tablet Dispensing Mechanism
        </h1>
        <p className="font-serif italic text-xs sm:text-sm text-[#525252] mt-1 max-w-4xl">
          Complete engineering specification, tolerance register, and digital twin assembly derived from 3D-printable mechanical blueprints (120mm Disc Rotor Assembly).
        </p>
      </div>

      {/* CAD Control Toolbar */}
      <CadControlToolbar />

      {/* Main Grid: 3D Viewport & Specification Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left 2 Cols: 3D Model Viewport */}
        <div className="lg:col-span-2 border border-[#111111] bg-white overflow-hidden hard-shadow-hover relative h-[420px] flex flex-col">
          <div className="flex items-center justify-between border-b border-[#111111] px-3 py-1.5 bg-[#F9F9F7] text-xs font-mono shrink-0">
            <div className="flex items-center gap-2 font-bold text-[#111111]">
              <Cpu size={13} />
              <span>FIG. 3.1: ORBITAL 3D DIGITAL TWIN ASSEMBLY</span>
            </div>
            <span className="text-[10px] text-[#737373]">1:1 DIGITAL SCALE</span>
          </div>
          <div className="flex-1 min-h-0 relative overflow-hidden">
            <DiscScene initialBgMode="paper" />
          </div>
        </div>

        {/* Right 1 Col: Engineering CAD Specs */}
        <div className="flex flex-col gap-4">
          <CadSpecsCard />

          {/* Key Mechanical Features Card */}
          <div className="bg-white border border-[#111111] p-4 flex-1 flex flex-col gap-2.5 hard-shadow-hover">
            <div className="flex items-center gap-2 border-b border-[#111111] pb-1.5">
              <ShieldCheck size={14} className="text-[#111111]" />
              <span className="font-serif font-bold text-xs uppercase tracking-widest text-[#111111]">
                OPERATING PRINCIPLES
              </span>
            </div>

            <ul className="space-y-2.5 text-xs font-serif leading-snug text-[#404040]">
              <li className="flex items-start gap-2">
                <CheckCircle2 size={13} className="text-[#111111] mt-0.5 shrink-0" />
                <span>
                  <strong className="font-mono text-[#111111] uppercase">10 Radial Storage Columns:</strong> Rotates in 36° increments actuated by a precision NEMA 17 stepper motor.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 size={13} className="text-[#111111] mt-0.5 shrink-0" />
                <span>
                  <strong className="font-mono text-[#111111] uppercase">Single Pocket Selector:</strong> Recess captures exactly ONE unit per indexed cycle without dual-feed risk.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 size={13} className="text-[#111111] mt-0.5 shrink-0" />
                <span>
                  <strong className="font-mono text-[#111111] uppercase">12mm Gravity Chute:</strong> Narrow exit prevents pill wedging and bridges directly into the collection tray.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 size={13} className="text-[#111111] mt-0.5 shrink-0" />
                <span>
                  <strong className="font-mono text-[#111111] uppercase">Exit Verification:</strong> Photoelectric beam confirms physical drop before acknowledging cycle completion.
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Section: Cross-Section & Exploded View Explanations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4">
        <div className="bg-white border border-[#111111] p-4 flex flex-col gap-2.5 hard-shadow-hover">
          <div className="flex items-center gap-2 border-b border-[#111111] pb-2">
            <Layers size={14} className="text-[#111111]" />
            <span className="font-serif font-bold text-xs uppercase tracking-widest text-[#111111]">
              EXPLODED ASSEMBLY LAYERS (SECTION B-B)
            </span>
          </div>
          <ol className="list-decimal list-inside space-y-1.5 text-xs font-mono text-[#404040]">
            <li><strong className="text-[#111111]">Transparent Cover:</strong> Clear acrylic dome secured with 6x M3 fastener points.</li>
            <li><strong className="text-[#111111]">Rotary Disc:</strong> 10 radial storage compartments for tablet columns.</li>
            <li><strong className="text-[#111111]">Single Pocket Disc:</strong> Captures 1 unit under active compartment.</li>
            <li><strong className="text-[#111111]">Base Housing:</strong> Rigid chassis featuring internal gravity chute.</li>
            <li><strong className="text-[#111111]">Outlet Gate:</strong> 12mm exit channel with sensor socket.</li>
            <li><strong className="text-[#111111]">NEMA 17 Stepper:</strong> Drives central rotary shaft at 200 steps/rev.</li>
            <li><strong className="text-[#111111]">Collection Tray:</strong> Front receiver tray accessible by patient.</li>
          </ol>
        </div>

        <div className="bg-white border border-[#111111] p-4 flex flex-col gap-2.5 hard-shadow-hover">
          <div className="flex items-center gap-2 border-b border-[#111111] pb-2">
            <Eye size={14} className="text-[#111111]" />
            <span className="font-serif font-bold text-xs uppercase tracking-widest text-[#111111]">
              CROSS-SECTION & POCKET SPECIFICATIONS
            </span>
          </div>
          <div className="space-y-2 text-xs font-mono">
            <div className="bg-[#F9F9F7] p-3 border border-[#111111]">
              <div className="font-bold text-[#111111] mb-1 uppercase tracking-wider">
                TABLET POCKET: 10mm W × 6mm D
              </div>
              <p className="text-[#525252] font-serif italic text-xs leading-normal">
                Engineered for round tablets Ø 8–9 mm and thickness ≤ 5 mm. Eliminates multi-drop.
              </p>
            </div>
            <div className="bg-[#F9F9F7] p-3 border border-[#111111]">
              <div className="font-bold text-[#111111] mb-1 uppercase tracking-wider">
                CAPSULE POCKET: 10mm W × 8mm D
              </div>
              <p className="text-[#525252] font-serif italic text-xs leading-normal">
                Engineered for gelatin capsules sizes 00#, 0#, 1# (Length ≤ 23 mm). Prevents jamming.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
