import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Plus, Edit2, Trash2, Calendar, Play, Pause } from 'lucide-react';
import { useSimulation } from '../hooks/useSimulation';
import { useRTC } from '../hooks/useRTC';
import type { DoseSchedule, SimulationSpeed } from '../types';

const SPEEDS: SimulationSpeed[] = [1, 10, 60, 600];

const emptyForm = (): Omit<DoseSchedule, 'id'> => ({
  medicineId: '', slotId: 1, time: '08:00', quantity: 1, frequency: 'DAILY', enabled: true,
});

export function SchedulePage() {
  const {
    schedules, medicines, slots, mode, isRunning,
    addSchedule, updateSchedule, removeSchedule, setMode,
    setSimulationSpeed, settings, startEngine, stopEngine,
  } = useSimulation();
  const { formattedTime, formattedDate, setCustomTime } = useRTC();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<DoseSchedule | null>(null);
  const [form, setForm] = useState(emptyForm());
  const [customTimeInput, setCustomTimeInput] = useState('08:00');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const med = medicines.find((m) => m.id === form.medicineId);
    if (editing) {
      updateSchedule(editing.id, { ...form, medicineName: med?.name });
    } else {
      addSchedule({ id: uuidv4(), ...form, medicineName: med?.name });
    }
    setShowForm(false); setEditing(null); setForm(emptyForm());
  };

  const handleEdit = (sc: DoseSchedule) => {
    setEditing(sc);
    setForm({ medicineId: sc.medicineId, slotId: sc.slotId, time: sc.time, quantity: sc.quantity, frequency: sc.frequency, enabled: sc.enabled });
    setShowForm(true);
  };

  return (
    <div className="h-full flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-100">Dose Schedule</h2>
          <p className="text-xs text-slate-500">{schedules.filter((s) => s.enabled).length} active schedules</p>
        </div>
        <button onClick={() => { setEditing(null); setForm(emptyForm()); setShowForm(true); }} className="btn-primary flex items-center gap-2">
          <Plus size={14} /> New Schedule
        </button>
      </div>

      <div className="panel-card">
        <div className="flex items-center gap-4 flex-wrap">
          <div>
            <div className="label-mono mb-1">Simulated Time</div>
            <div className="text-xl font-mono font-bold text-blue-400">{formattedTime}</div>
            <div className="text-xs text-slate-500">{formattedDate}</div>
          </div>
          <div className="h-8 w-px bg-panel-600" />
          <div>
            <div className="label-mono mb-1">Speed</div>
            <div className="flex gap-1">
              {SPEEDS.map((speed) => (
                <button key={speed} onClick={() => setSimulationSpeed(speed)}
                  className={`px-2 py-1 text-xs font-mono rounded border transition-colors ${
                    settings.simulationSpeed === speed ? 'bg-blue-600 border-blue-500 text-white' : 'bg-panel-700 border-panel-600 text-slate-400 hover:text-slate-200'
                  }`}>
                  ×{speed}
                </button>
              ))}
            </div>
          </div>
          <div className="h-8 w-px bg-panel-600" />
          <div>
            <div className="label-mono mb-1">Set Time</div>
            <div className="flex gap-2">
              <input type="time" value={customTimeInput} onChange={(e) => setCustomTimeInput(e.target.value)}
                className="bg-panel-700 border border-panel-600 rounded px-2 py-1 text-sm text-slate-200 font-mono focus:border-blue-500 outline-none" />
              <button onClick={() => setCustomTime(customTimeInput)} className="btn-secondary text-xs">Apply</button>
            </div>
          </div>
          <div className="h-8 w-px bg-panel-600" />
          <div>
            <div className="label-mono mb-1">Mode</div>
            <div className="flex gap-1">
              {(['AUTO', 'MANUAL'] as const).map((m) => (
                <button key={m} onClick={() => setMode(m)}
                  className={`px-3 py-1 text-xs font-mono rounded border transition-colors ${
                    mode === m ? (m === 'AUTO' ? 'bg-green-600 border-green-500 text-white' : 'bg-yellow-600 border-yellow-500 text-white') : 'bg-panel-700 border-panel-600 text-slate-400 hover:text-slate-200'
                  }`}>{m}</button>
              ))}
            </div>
          </div>
          <div className="ml-auto">
            <button onClick={isRunning ? stopEngine : startEngine}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium ${
                isRunning ? 'btn-warning' : 'btn-success'
              }`}>
              {isRunning ? <><Pause size={12} /> Pause</> : <><Play size={12} /> Run</>}
            </button>
          </div>
        </div>
      </div>

      {showForm && (
        <div className="panel-card">
          <h3 className="text-sm font-bold text-slate-200 mb-3">{editing ? 'Edit Schedule' : 'New Schedule'}</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-3 gap-3">
            <div>
              <label className="label-mono block mb-1">Medicine *</label>
              <select required value={form.medicineId} onChange={(e) => setForm({ ...form, medicineId: e.target.value })}
                className="w-full bg-panel-700 border border-panel-600 rounded px-3 py-2 text-sm text-slate-200 focus:border-blue-500 outline-none">
                <option value="">Select...</option>
                {medicines.filter((m) => m.active).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label-mono block mb-1">Slot</label>
              <select value={form.slotId} onChange={(e) => setForm({ ...form, slotId: parseInt(e.target.value) })}
                className="w-full bg-panel-700 border border-panel-600 rounded px-3 py-2 text-sm text-slate-200 focus:border-blue-500 outline-none">
                {slots.map((s) => <option key={s.id} value={s.id}>Slot {s.id}</option>)}
              </select>
            </div>
            <div>
              <label className="label-mono block mb-1">Time</label>
              <input type="time" required value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })}
                className="w-full bg-panel-700 border border-panel-600 rounded px-3 py-2 text-sm text-slate-200 focus:border-blue-500 outline-none" />
            </div>
            <div>
              <label className="label-mono block mb-1">Quantity</label>
              <input type="number" min={1} value={form.quantity} onChange={(e) => setForm({ ...form, quantity: parseInt(e.target.value) })}
                className="w-full bg-panel-700 border border-panel-600 rounded px-3 py-2 text-sm text-slate-200 focus:border-blue-500 outline-none" />
            </div>
            <div>
              <label className="label-mono block mb-1">Frequency</label>
              <select value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value as DoseSchedule['frequency'] })}
                className="w-full bg-panel-700 border border-panel-600 rounded px-3 py-2 text-sm text-slate-200 focus:border-blue-500 outline-none">
                <option value="ONCE">Once</option>
                <option value="DAILY">Daily</option>
                <option value="MULTIPLE_DAILY">Multiple Daily</option>
              </select>
            </div>
            <div className="flex flex-col justify-end">
              <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer mb-2">
                <input type="checkbox" checked={form.enabled} onChange={(e) => setForm({ ...form, enabled: e.target.checked })} className="accent-blue-500" /> Enabled
              </label>
              <div className="flex gap-2">
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" className="btn-primary flex-1">{editing ? 'Update' : 'Add'}</button>
              </div>
            </div>
          </form>
        </div>
      )}

      <div className="panel-card flex-1 overflow-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-panel-600">
              {['Time', 'Medicine', 'Slot', 'Qty', 'Frequency', 'Status', 'Actions'].map((h) => (
                <th key={h} className="text-left label-mono py-2 px-2">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {schedules.slice().sort((a, b) => a.time.localeCompare(b.time)).map((sc) => (
              <tr key={sc.id} className="border-b border-panel-700 hover:bg-panel-700/30">
                <td className="py-2 px-2 font-mono font-bold text-blue-400">{sc.time}</td>
                <td className="py-2 px-2 text-slate-200">{sc.medicineName ?? sc.medicineId}</td>
                <td className="py-2 px-2 font-mono text-slate-400">S{sc.slotId}</td>
                <td className="py-2 px-2 font-mono text-slate-400">{sc.quantity}</td>
                <td className="py-2 px-2 text-slate-400 text-xs">{sc.frequency}</td>
                <td className="py-2 px-2">
                  <button onClick={() => updateSchedule(sc.id, { enabled: !sc.enabled })}
                    className={`status-indicator border cursor-pointer ${
                      sc.enabled ? 'bg-green-400/10 text-green-400 border-green-400/20' : 'bg-slate-700 text-slate-500 border-slate-600'
                    }`}>
                    {sc.enabled ? 'ENABLED' : 'DISABLED'}
                  </button>
                </td>
                <td className="py-2 px-2">
                  <div className="flex gap-2">
                    <button onClick={() => handleEdit(sc)} className="text-slate-400 hover:text-blue-400"><Edit2 size={14} /></button>
                    <button onClick={() => removeSchedule(sc.id)} className="text-slate-400 hover:text-red-400"><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {schedules.length === 0 && (
          <div className="flex flex-col items-center gap-2 py-12 text-slate-500"><Calendar size={36} /><p className="text-sm">No schedules yet</p></div>
        )}
      </div>
    </div>
  );
}
