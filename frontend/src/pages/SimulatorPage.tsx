import { DiscScene } from '../components/3d/DiscScene';
import { SimulationControls } from '../components/controls/SimulationControls';
import { ManualSlotSelector } from '../components/controls/ManualSlotSelector';
import { CadControlToolbar } from '../components/controls/CadControlToolbar';
import { CadSpecsCard } from '../components/cards/CadSpecsCard';
import { FaultInjector } from '../components/controls/FaultInjector';
import { TimelinePanel } from '../components/timeline/TimelinePanel';
import { useSimulation } from '../hooks/useSimulation';
import { useSimulationStore } from '../stores/simulationStore';
import { Zap } from 'lucide-react';

export function SimulatorPage() {
  const { motor, systemState, isDispensing, activeDispenseSlot } = useSimulation();
  const dispenseSteps = useSimulationStore((s) => s.dispenseSteps);

  return (
    <div className="h-full flex flex-col gap-2">
      {/* Top CAD Blueprint Control Toolbar */}
      <CadControlToolbar />

      <div className="flex flex-1 gap-3 min-h-0 pb-0">
        {/* 3D + slot selector */}
        <div className="flex-1 flex flex-col gap-3 min-w-0">
          <div className="flex-1 rounded-lg border border-slate-300 bg-white overflow-hidden shadow-md" style={{ minHeight: 320 }}>
            <DiscScene initialBgMode="white" />
          </div>
          <ManualSlotSelector />
        </div>

        {/* System status & CAD specs */}
        <div className="w-52 shrink-0 flex flex-col gap-3">
          <CadSpecsCard />

          <div className="panel-card">
            <div className="label-mono mb-2">System</div>
            <div className="space-y-1.5">
              {[
                { label: 'STATE', value: systemState },
                { label: 'CURRENT SLOT', value: String(motor.currentSlot) },
                { label: 'TARGET SLOT', value: String(motor.targetSlot) },
                { label: 'MOTOR', value: motor.state },
                { label: 'DIRECTION', value: motor.direction },
                { label: 'ANGLE', value: `${motor.currentAngle.toFixed(1)}°` },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between">
                  <span className="label-mono">{label}</span>
                  <span className="value-display">{value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="panel-card flex-1 flex flex-col min-h-0">
            <div className="flex items-center gap-2 mb-2">
              <Zap size={12} className={isDispensing ? 'text-cyan-400' : 'text-slate-500'} />
              <span className="label-mono">
                {isDispensing ? `Slot ${activeDispenseSlot}` : 'Sequence'}
              </span>
            </div>
            <div className="overflow-y-auto space-y-1">
              {dispenseSteps.length === 0 ? (
                <div className="text-xs text-slate-600 py-2">Ready</div>
              ) : dispenseSteps.map((step) => (
                <div key={step.step} className={`flex gap-2 text-xs py-0.5 ${
                  step.status === 'DONE' ? 'text-green-400' :
                  step.status === 'IN_PROGRESS' ? 'text-cyan-400 font-medium' :
                  step.status === 'FAILED' ? 'text-red-400' : 'text-slate-600'
                }`}>
                  <span className="font-mono w-4 shrink-0">{step.step}.</span>
                  <span className="flex-1 leading-tight">{step.description}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Fault injector + timeline */}
        <div className="w-48 shrink-0 flex flex-col gap-3">
          <FaultInjector />
          <div className="flex-1 min-h-0"><TimelinePanel /></div>
        </div>
      </div>
      <SimulationControls />
    </div>
  );
}
