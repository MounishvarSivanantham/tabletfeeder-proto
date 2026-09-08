import { useSimulation } from '../hooks/useSimulation';
import { SensorCard } from '../components/cards/SensorCard';
import { FaultInjector } from '../components/controls/FaultInjector';

export function SensorsPage() {
  const { sensors, faults } = useSimulation();

  return (
    <div className="h-full flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-bold text-slate-100">Sensor Panel</h2>
        <p className="text-xs text-slate-500">Live virtual sensor states — updated every animation frame</p>
      </div>
      <div className="flex gap-4 flex-1 min-h-0">
        <div className="flex-1 grid grid-cols-2 gap-4 content-start">
          <SensorCard label="HOME POSITION SENSOR" value={sensors.home} description="Detects when disc is at home position (Slot 1 aligned with outlet)" />
          <SensorCard label="TABLET DETECTION SENSOR" value={sensors.tabletDetected} description="Optical sensor at outlet — confirms tablet has passed through" />
          <SensorCard label="SLOT OCCUPANCY SENSOR" value={sensors.slotOccupied} description="Detects whether current slot contains a tablet" />
          <SensorCard label="JAM DETECTION SENSOR" value={sensors.jammed} description="Detects mechanical obstruction in disc or outlet path" />
          <div className="col-span-2 panel-card">
            <div className="label-mono mb-3">Active Faults</div>
            <div className="grid grid-cols-5 gap-2">
              {Object.entries(faults).map(([key, val]) => (
                <div key={key} className={`flex flex-col items-center p-2 rounded border text-center ${
                  val ? 'border-red-500/40 bg-red-500/10' : 'border-panel-600'
                }`}>
                  <span className={`w-2 h-2 rounded-full mb-1 ${val ? 'bg-red-500 animate-pulse' : 'bg-slate-700'}`} />
                  <span className="text-[10px] font-mono text-slate-400 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                  <span className={`text-xs font-bold mt-0.5 ${val ? 'text-red-400' : 'text-slate-600'}`}>{val ? 'FAULT' : 'OK'}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="w-56 shrink-0">
          <FaultInjector />
          <div className="panel-card mt-3">
            <div className="label-mono mb-2">Notes</div>
            <ul className="text-xs text-slate-500 space-y-1.5 list-disc list-inside">
              <li>Sensors update every animation frame (60fps)</li>
              <li>Faults override normal sensor readings</li>
              <li>Jammed state prevents dispensing</li>
              <li>Sensor faults block safety pre-checks</li>
              <li>All faults can be cleared safely</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
