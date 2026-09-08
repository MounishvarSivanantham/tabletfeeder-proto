import { DiscScene } from '../components/3d/DiscScene';
import { CadControlToolbar } from '../components/controls/CadControlToolbar';
import { CadSpecsCard } from '../components/cards/CadSpecsCard';
import { Cpu, Layers, Eye, ShieldCheck, CheckCircle2 } from 'lucide-react';

export function MechanismPage() {
  return (
    <div className="h-full flex flex-col gap-3 overflow-y-auto pr-1">
      {/* Header Banner */}
      <div className="bg-panel-800 border border-panel-600 rounded-lg p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <Cpu className="text-blue-400" size={20} />
            <span>Rotary Disc Single-Tablet Dispensing Mechanism</span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Engineering specification & virtual prototype digital twin derived from 3D printable mechanical blueprints (120mm Disc Assembly).
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="px-2.5 py-1 rounded bg-blue-950 border border-blue-600 text-blue-300 font-semibold">
            3D PRINTABLE PLA/PETG/ABS
          </span>
          <span className="px-2.5 py-1 rounded bg-green-950 border border-green-600 text-green-300 font-semibold">
            SINGLE-TABLET GUARANTEE
          </span>
        </div>
      </div>

      {/* CAD Control Toolbar */}
      <CadControlToolbar />

      {/* Main Grid: 3D Viewport & Specification Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 min-h-[420px]">
        {/* Left 2 Cols: 3D Interactive Model */}
        <div className="lg:col-span-2 rounded-lg border border-slate-300 bg-white overflow-hidden shadow-md relative min-h-[380px]">
          <DiscScene initialBgMode="white" />
        </div>

        {/* Right 1 Col: Engineering CAD Specs */}
        <div className="flex flex-col gap-3">
          <CadSpecsCard />

          {/* Key Mechanical Features Card */}
          <div className="panel-card flex-1 flex flex-col gap-2">
            <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-green-400 border-b border-panel-700 pb-2">
              <ShieldCheck size={14} />
              <span>MECHANICAL OPERATING PRINCIPLE</span>
            </div>
            <ul className="space-y-2 text-xs text-slate-300">
              <li className="flex items-start gap-2">
                <CheckCircle2 size={13} className="text-green-400 mt-0.5 shrink-0" />
                <span>
                  <strong className="text-slate-100">10 Radial Storage Compartments:</strong> Rotates in 36° steps driven by a NEMA 17 stepper motor.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 size={13} className="text-green-400 mt-0.5 shrink-0" />
                <span>
                  <strong className="text-slate-100">Single Pocket Selector:</strong> Recess underneath captures exactly ONE tablet or capsule at a time.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 size={13} className="text-green-400 mt-0.5 shrink-0" />
                <span>
                  <strong className="text-slate-100">12mm Narrow Outlet Gate:</strong> Ensures zero jamming and prevents multiple pills from exiting concurrently.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 size={13} className="text-green-400 mt-0.5 shrink-0" />
                <span>
                  <strong className="text-slate-100">Sensor Exit Verification:</strong> Photoelectric tablet sensor verifies physical drop into collection tray.
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Section: Cross-Section & Exploded View Explanations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pb-4">
        <div className="panel-card flex flex-col gap-2">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-purple-400 border-b border-panel-700 pb-2">
            <Layers size={14} />
            <span>EXPLODED ASSEMBLY LAYERS (Section B-B)</span>
          </div>
          <ol className="list-decimal list-inside space-y-1.5 text-xs text-slate-300 font-mono">
            <li><strong className="text-slate-100">Transparent Cover:</strong> Clear acrylic dome lid with 6x M3 screws.</li>
            <li><strong className="text-slate-100">Rotary Disc:</strong> 10 compartments holding tablets/capsules.</li>
            <li><strong className="text-slate-100">Single Pocket Disc:</strong> Captures 1 dose under compartment.</li>
            <li><strong className="text-slate-100">Base Housing:</strong> 3D printed chassis with internal drop chute.</li>
            <li><strong className="text-slate-100">Outlet Gate:</strong> 12mm exit channel with sensor socket.</li>
            <li><strong className="text-slate-100">NEMA 17 Stepper:</strong> Drives central shaft via 200 steps/rev.</li>
            <li><strong className="text-slate-100">Collection Tray:</strong> Removable front tray receiving doses.</li>
          </ol>
        </div>

        <div className="panel-card flex flex-col gap-2">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-amber-400 border-b border-panel-700 pb-2">
            <Eye size={14} />
            <span>CROSS-SECTION & POCKET SPECIFICATIONS</span>
          </div>
          <div className="space-y-2 text-xs text-slate-300">
            <div className="bg-panel-900 p-2.5 rounded border border-panel-700 font-mono">
              <div className="text-amber-400 font-bold mb-1">TABLET POCKET: 10mm W × 6mm D</div>
              <div>Designed for round tablets Ø 8–9 mm and thickness ≤ 5 mm.</div>
            </div>
            <div className="bg-panel-900 p-2.5 rounded border border-panel-700 font-mono">
              <div className="text-blue-400 font-bold mb-1">CAPSULE POCKET: 10mm W × 8mm D</div>
              <div>Designed for gelatin capsules 00#, 0#, 1# (Length ≤ 23 mm).</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
