import { useSimulation } from '../hooks/useSimulation';
import type { SimulationSpeed } from '../types';

const SPEEDS: SimulationSpeed[] = [1, 10, 60, 600];

export function SettingsPage() {
  const { settings, updateSettings } = useSimulation();

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-2xl space-y-6">
        <div>
          <h2 className="text-lg font-bold text-slate-100">Settings</h2>
          <p className="text-xs text-slate-500">Configure simulation parameters</p>
        </div>

        <div className="panel-card">
          <h3 className="text-sm font-bold text-slate-200 mb-4">Simulation</h3>
          <div className="space-y-4">
            <div>
              <label className="label-mono block mb-2">Simulation Speed</label>
              <div className="flex gap-2">
                {SPEEDS.map((speed) => (
                  <button key={speed} onClick={() => updateSettings({ simulationSpeed: speed })}
                    className={`px-4 py-2 text-sm font-mono rounded border transition-colors ${
                      settings.simulationSpeed === speed ? 'bg-blue-600 border-blue-500 text-white' : 'bg-panel-700 border-panel-600 text-slate-400 hover:text-slate-200'
                    }`}>
                    ×{speed}
                  </button>
                ))}
              </div>
              <p className="text-xs text-slate-500 mt-1">×600 simulates a full day in ~2.4 minutes</p>
            </div>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
                <input type="checkbox" checked={settings.useRealTime}
                  onChange={(e) => updateSettings({ useRealTime: e.target.checked })}
                  className="accent-blue-500" />
                Use real system time
              </label>
            </div>
          </div>
        </div>

        <div className="panel-card">
          <h3 className="text-sm font-bold text-slate-200 mb-4">Motor Parameters</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-mono block mb-1">Motor RPM</label>
              <input type="number" min={1} max={60} value={settings.motorRPM}
                onChange={(e) => updateSettings({ motorRPM: parseInt(e.target.value) })}
                className="w-full bg-panel-700 border border-panel-600 rounded px-3 py-2 text-sm text-slate-200 focus:border-blue-500 outline-none font-mono" />
            </div>
            <div>
              <label className="label-mono block mb-1">Steps / Revolution</label>
              <input type="number" min={100} max={400} step={100} value={settings.stepsPerRevolution}
                onChange={(e) => updateSettings({ stepsPerRevolution: parseInt(e.target.value) })}
                className="w-full bg-panel-700 border border-panel-600 rounded px-3 py-2 text-sm text-slate-200 focus:border-blue-500 outline-none font-mono" />
            </div>
            <div>
              <label className="label-mono block mb-1">Microstepping</label>
              <select value={settings.microstepping} onChange={(e) => updateSettings({ microstepping: parseInt(e.target.value) })}
                className="w-full bg-panel-700 border border-panel-600 rounded px-3 py-2 text-sm text-slate-200 focus:border-blue-500 outline-none">
                {[1, 2, 4, 8, 16, 32].map((v) => <option key={v} value={v}>×{v}</option>)}
              </select>
            </div>
            <div>
              <label className="label-mono block mb-1">Acceleration</label>
              <input type="number" min={0.1} max={5} step={0.1} value={settings.acceleration}
                onChange={(e) => updateSettings({ acceleration: parseFloat(e.target.value) })}
                className="w-full bg-panel-700 border border-panel-600 rounded px-3 py-2 text-sm text-slate-200 focus:border-blue-500 outline-none font-mono" />
            </div>
          </div>
        </div>

        <div className="panel-card">
          <h3 className="text-sm font-bold text-slate-200 mb-4">Sensor Parameters</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-mono block mb-1">Sensor Delay (ms)</label>
              <input type="number" min={0} max={2000} step={50} value={settings.sensorDelay}
                onChange={(e) => updateSettings({ sensorDelay: parseInt(e.target.value) })}
                className="w-full bg-panel-700 border border-panel-600 rounded px-3 py-2 text-sm text-slate-200 focus:border-blue-500 outline-none font-mono" />
            </div>
            <div>
              <label className="label-mono block mb-1">Slot Capacity</label>
              <input type="number" min={5} max={20} value={settings.slotCapacity}
                onChange={(e) => updateSettings({ slotCapacity: parseInt(e.target.value) })}
                className="w-full bg-panel-700 border border-panel-600 rounded px-3 py-2 text-sm text-slate-200 focus:border-blue-500 outline-none font-mono" />
            </div>
          </div>
        </div>

        <div className="panel-card">
          <h3 className="text-sm font-bold text-slate-200 mb-4">Device Configuration</h3>
          <div className="space-y-2 text-sm">
            {[
              { label: 'Number of slots', value: '10 (fixed)' },
              { label: 'Angle per slot', value: '36°' },
              { label: 'Hardware mode', value: 'SimulationHardware', color: 'text-blue-400' },
              { label: 'Hardware interface', value: 'FeederHardware v1' },
              { label: 'ESP32 stub', value: 'Ready (not connected)' },
            ].map(({ label, value, color }) => (
              <div key={label} className="flex justify-between">
                <span className="text-slate-500">{label}</span>
                <span className={`font-mono ${color ?? 'text-slate-300'}`}>{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
