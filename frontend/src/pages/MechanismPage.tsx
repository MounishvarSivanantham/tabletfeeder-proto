import { DiscScene } from '../components/3d/DiscScene';
import { CadControlToolbar } from '../components/controls/CadControlToolbar';
import { CadSpecsCard } from '../components/cards/CadSpecsCard';
import { Cpu, Layers, Eye, ShieldCheck, CheckCircle2, FileText } from 'lucide-react';

export function MechanismPage() {
  return (
    <div className="space-y-6 pb-12 select-none">
      {/* Header Document Banner */}
      <div className="bg-white border-2 border-black p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-black pb-3 mb-4">
          <div className="flex items-center gap-2">
            <FileText size={16} strokeWidth={1.5} className="text-black" />
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#525252]">
              ENGINEERING REGISTER • SPECIFICATION DOC. NO. STF-120
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono font-bold">
            <span className="border border-black px-2.5 py-0.5 bg-white text-black">
              PLA / PETG / ABS
            </span>
            <span className="border border-black px-2.5 py-0.5 bg-black text-white">
              SINGLE-TABLET GUARANTEE
            </span>
          </div>
        </div>

        <h1 className="font-serif font-black text-3xl sm:text-4xl text-black tracking-tight uppercase">
          Rotary Disc Single-Tablet Dispensing Mechanism
        </h1>
        <p className="font-body italic text-sm text-[#525252] mt-2 max-w-4xl leading-relaxed">
          Complete engineering specification, tolerance register, and digital twin assembly derived from 3D-printable mechanical blueprints (120mm Disc Rotor Assembly).
        </p>
      </div>

      {/* CAD Control Toolbar */}
      <CadControlToolbar />

      {/* Main Grid: 3D Viewport & Specification Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: 3D Model Viewport */}
        <div className="lg:col-span-2 border-2 border-black bg-white overflow-hidden relative h-[440px] flex flex-col">
          <div className="flex items-center justify-between border-b-2 border-black px-4 py-2 bg-white text-xs font-mono shrink-0">
            <div className="flex items-center gap-2 font-black uppercase text-black">
              <Cpu size={14} strokeWidth={1.5} />
              <span>FIG. 3.1: ORBITAL 3D DIGITAL TWIN ASSEMBLY</span>
            </div>
            <span className="text-[10px] text-[#525252] font-bold uppercase">1:1 DIGITAL SCALE</span>
          </div>
          <div className="flex-1 min-h-0 relative overflow-hidden">
            <DiscScene />
          </div>
        </div>

        {/* Right 1 Col: Engineering CAD Specs */}
        <div className="flex flex-col gap-6">
          <CadSpecsCard />

          {/* Key Mechanical Features Card */}
          <div className="bg-white border-2 border-black p-5 flex-1 flex flex-col gap-3">
            <div className="flex items-center gap-2 border-b-2 border-black pb-2">
              <ShieldCheck size={16} strokeWidth={1.5} className="text-black" />
              <span className="font-serif font-black text-xs uppercase tracking-widest text-black">
                OPERATING PRINCIPLES
              </span>
            </div>

            <ul className="space-y-3 text-xs font-body leading-relaxed text-black">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={14} strokeWidth={1.5} className="text-black mt-0.5 shrink-0" />
                <span>
                  <strong className="font-mono text-black uppercase">10 Radial Storage Columns:</strong> Rotates in 36° increments actuated by a precision NEMA 17 stepper motor.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={14} strokeWidth={1.5} className="text-black mt-0.5 shrink-0" />
                <span>
                  <strong className="font-mono text-black uppercase">Single Pocket Selector:</strong> Recess captures exactly ONE unit per indexed cycle without dual-feed risk.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={14} strokeWidth={1.5} className="text-black mt-0.5 shrink-0" />
                <span>
                  <strong className="font-mono text-black uppercase">12mm Gravity Chute:</strong> Narrow exit prevents pill wedging and bridges directly into the collection tray.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={14} strokeWidth={1.5} className="text-black mt-0.5 shrink-0" />
                <span>
                  <strong className="font-mono text-black uppercase">Exit Verification:</strong> Photoelectric beam confirms physical drop before acknowledging cycle completion.
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Section: Cross-Section & Exploded View Explanations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6">
        <div className="bg-white border-2 border-black p-6 flex flex-col gap-3">
          <div className="flex items-center gap-2 border-b-2 border-black pb-2.5">
            <Layers size={16} strokeWidth={1.5} className="text-black" />
            <span className="font-serif font-black text-xs uppercase tracking-widest text-black">
              EXPLODED ASSEMBLY LAYERS (SECTION B-B)
            </span>
          </div>
          <ol className="list-decimal list-inside space-y-2 text-xs font-mono text-[#525252]">
            <li><strong className="text-black">Transparent Cover:</strong> Clear acrylic dome secured with 6x M3 fastener points.</li>
            <li><strong className="text-black">Rotary Disc:</strong> 10 radial storage compartments for tablet columns.</li>
            <li><strong className="text-black">Single Pocket Disc:</strong> Captures 1 unit under active compartment.</li>
            <li><strong className="text-black">Base Housing:</strong> Rigid chassis featuring internal gravity chute.</li>
            <li><strong className="text-black">Outlet Gate:</strong> 12mm exit channel with sensor socket.</li>
            <li><strong className="text-black">NEMA 17 Stepper:</strong> Drives central rotary shaft at 200 steps/rev.</li>
            <li><strong className="text-black">Collection Tray:</strong> Front receiver tray accessible by patient.</li>
          </ol>
        </div>

        <div className="bg-white border-2 border-black p-6 flex flex-col gap-3">
          <div className="flex items-center gap-2 border-b-2 border-black pb-2.5">
            <Eye size={16} strokeWidth={1.5} className="text-black" />
            <span className="font-serif font-black text-xs uppercase tracking-widest text-black">
              INTERNAL CROSS-SECTION CUTAWAY (A-A)
            </span>
          </div>
          <div className="space-y-3 text-xs font-body leading-relaxed text-[#525252]">
            <p>
              The cross-section view reveals the vertical gravity transfer sequence. Each column holds stacked tablets resting on the stationary barrier plate until positioned over the single-pocket aperture.
            </p>
            <p>
              Tolerances between rotating surfaces maintain ±0.20mm clearance fit, preventing powder dust accumulation and eliminating binding resistance.
            </p>
            <div className="border border-black p-3 bg-[#F5F5F5] font-mono text-[11px] text-black">
              DIMENSIONAL CRITICAL PATH: 120.0mm Disc Ø • 9.0mm Pocket Ø • 12.0mm Gate Ø
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
