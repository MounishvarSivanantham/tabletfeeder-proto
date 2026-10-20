import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import {
  Plus,
  Edit2,
  Trash2,
  Calendar,
  Play,
  Pause,
  Clock,
  Sparkles,
  Utensils,
  Sun,
  Sunset,
  Moon,
  Calculator,
} from 'lucide-react';
import { useSimulation } from '../hooks/useSimulation';
import { useRTC } from '../hooks/useRTC';
import type { DoseSchedule, DosePeriod, MealTiming, SimulationSpeed } from '../types';

const SPEEDS: SimulationSpeed[] = [1, 10, 60, 600];

const emptyForm = (): Omit<DoseSchedule, 'id'> & { period: DosePeriod; mealTiming: MealTiming; monthlyRequirement: number } => ({
  medicineId: '',
  slotId: 1,
  time: '08:00',
  period: 'MORNING',
  mealTiming: 'AFTER_FOOD',
  quantity: 1,
  monthlyRequirement: 30,
  frequency: 'DAILY',
  enabled: true,
});

export function SchedulePage() {
  const navigate = useNavigate();
  const {
    schedules,
    medicines,
    slots,
    mode,
    isRunning,
    addSchedule,
    updateSchedule,
    removeSchedule,
    setMode,
    setSimulationSpeed,
    settings,
    startEngine,
    stopEngine,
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
    setShowForm(false);
    setEditing(null);
    setForm(emptyForm());
  };

  const handleEdit = (sc: DoseSchedule) => {
    setEditing(sc);
    setForm({
      medicineId: sc.medicineId,
      slotId: sc.slotId,
      time: sc.time,
      period: sc.period || 'MORNING',
      mealTiming: sc.mealTiming || 'AFTER_FOOD',
      quantity: sc.quantity,
      monthlyRequirement: sc.monthlyRequirement || 30,
      frequency: sc.frequency,
      enabled: sc.enabled,
    });
    setShowForm(true);
  };

  return (
    <div className="space-y-6 pb-12 select-none">
      {/* Top Header Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4 shadow-sm">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-sky-700 block">
            SECTION IV • DOSING SCHEDULE & TIMETABLE
          </span>
          <h1 className="font-display font-black text-2xl sm:text-3xl text-slate-900 tracking-tight uppercase">
            Medication Schedule & Meal Timings
          </h1>
          <p className="font-sans text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Synchronized dispensing timetable with meal context (Before/After Food), daily periods, and monthly capacity calculations.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/setup/auto')}
            className="btn-primary text-xs font-mono uppercase tracking-wider py-2.5 px-4 rounded-xl flex items-center gap-2 shadow-sm"
          >
            <Sparkles size={14} />
            <span>AUTO MODE (SCAN RX)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setForm(emptyForm());
              setShowForm(!showForm);
            }}
            className="btn-secondary text-xs font-mono uppercase tracking-wider py-2.5 px-4 rounded-xl flex items-center gap-1.5 shadow-sm"
          >
            <Plus size={14} />
            <span>{showForm ? 'CLOSE MANUAL FORM' : 'MANUAL ENTRY'}</span>
          </button>
        </div>
      </div>

      {/* Synchronized Master Timekeeper Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4 text-xs font-mono shadow-sm">
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-2.5">
            <Clock size={16} className="text-sky-600" />
            <div>
              <span className="text-[10px] text-slate-400 block uppercase font-bold">MASTER CLOCK</span>
              <span className="font-bold text-base text-slate-900">{formattedTime}</span>
            </div>
          </div>
          <span className="text-xs text-slate-400 border-l border-slate-200 pl-4 hidden sm:inline">
            {formattedDate}
          </span>
        </div>

        {/* Speed Selector */}
        <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
          <span className="px-2.5 py-1 text-[10px] text-slate-500 uppercase font-bold border-r border-slate-200">
            RATE:
          </span>
          {SPEEDS.map((speed) => (
            <button
              key={speed}
              type="button"
              onClick={() => setSimulationSpeed(speed)}
              className={`px-2.5 py-1 text-xs font-bold transition-all ${
                settings.simulationSpeed === speed
                  ? 'bg-sky-600 text-white font-black'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {speed}×
            </button>
          ))}
        </div>

        {/* Fast Forward Time Setting */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-slate-500 uppercase font-bold">ADJUST:</span>
          <input
            type="time"
            value={customTimeInput}
            onChange={(e) => setCustomTimeInput(e.target.value)}
            className="py-1 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-md font-mono"
          />
          <button
            type="button"
            onClick={() => setCustomTime(customTimeInput)}
            className="px-2.5 py-1 rounded-md border border-slate-300 text-xs font-mono font-bold text-slate-700 hover:bg-slate-50"
          >
            SET
          </button>
        </div>

        {/* Sequence Mode & Engine Run */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMode(mode === 'AUTO' ? 'MANUAL' : 'AUTO')}
            className="border border-slate-300 px-3 py-1 rounded-lg font-bold bg-white text-slate-800 hover:bg-slate-50"
          >
            MODE: {mode}
          </button>

          <button
            type="button"
            onClick={isRunning ? stopEngine : startEngine}
            className={`px-3 py-1 rounded-lg font-bold flex items-center gap-1.5 ${
              isRunning ? 'bg-amber-600 text-white' : 'bg-emerald-600 text-white'
            }`}
          >
            {isRunning ? <><Pause size={12} /> PAUSE</> : <><Play size={12} /> RUN</>}
          </button>
        </div>
      </div>

      {/* Manual Creation Form Panel */}
      {showForm && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-md">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-5">
            <h2 className="font-display font-black text-xl uppercase tracking-tight text-slate-900">
              {editing ? 'Edit Medication Schedule' : 'Manual Dosing Timetable Entry'}
            </h2>
            <span className="font-mono text-[10px] text-sky-700 bg-sky-50 border border-sky-200 px-2.5 py-0.5 rounded-full uppercase font-bold">
              MANUAL MODE
            </span>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-5 text-xs font-mono">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Pharmaceutical Item *</label>
              <select
                required
                value={form.medicineId}
                onChange={(e) => setForm({ ...form, medicineId: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
              >
                <option value="">Select medicine...</option>
                {medicines
                  .filter((m) => m.active)
                  .map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.dosage}{m.unit})
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">Assigned Radial Slot</label>
              <select
                value={form.slotId}
                onChange={(e) => setForm({ ...form, slotId: parseInt(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
              >
                {slots.map((s) => (
                  <option key={s.id} value={s.id}>
                    Slot #{s.id} ({s.medicineName || 'Available'})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">Dispensing Time (24h)</label>
              <input
                type="time"
                required
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">Daily Period</label>
              <select
                value={form.period}
                onChange={(e) => setForm({ ...form, period: e.target.value as DosePeriod })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
              >
                <option value="MORNING">Morning (08:00)</option>
                <option value="AFTERNOON">Afternoon (13:00)</option>
                <option value="NIGHT">Night (20:00)</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">Meal Context</label>
              <select
                value={form.mealTiming}
                onChange={(e) => setForm({ ...form, mealTiming: e.target.value as MealTiming })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
              >
                <option value="AFTER_FOOD">🍽️ After Food</option>
                <option value="BEFORE_FOOD">🍏 Before Food</option>
                <option value="WITH_FOOD">🥗 With Food</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">Monthly Tablets Calculation</label>
              <div className="flex items-center gap-2 py-2 px-3 rounded-lg border border-slate-200 bg-slate-50 text-slate-800 font-bold">
                <Calculator size={14} className="text-sky-600" />
                <span>30-Day Total: {form.quantity * 30} Tablets</span>
              </div>
            </div>

            <div className="flex items-end justify-between sm:col-span-3 pt-3 border-t border-slate-100">
              <label className="flex items-center gap-2 cursor-pointer font-bold uppercase text-slate-800">
                <input
                  type="checkbox"
                  checked={form.enabled}
                  onChange={(e) => setForm({ ...form, enabled: e.target.checked })}
                  className="accent-sky-600"
                />
                <span>ACTIVATE SCHEDULE</span>
              </label>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 font-bold text-slate-600 hover:bg-slate-50"
                >
                  CANCEL
                </button>
                <button type="submit" className="btn-primary px-5 py-2 rounded-xl font-bold">
                  {editing ? 'CONFIRM UPDATE' : 'ENTER SCHEDULE'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Schedule Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <table className="w-full text-xs font-mono border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
              <th className="py-3 px-4 text-left font-bold uppercase tracking-wider">TIME</th>
              <th className="py-3 px-4 text-left font-bold uppercase tracking-wider">PERIOD</th>
              <th className="py-3 px-4 text-left font-bold uppercase tracking-wider">PRESCRIBED MEDICINE</th>
              <th className="py-3 px-4 text-left font-bold uppercase tracking-wider">MEAL TIMING</th>
              <th className="py-3 px-4 text-left font-bold uppercase tracking-wider">SLOT</th>
              <th className="py-3 px-4 text-left font-bold uppercase tracking-wider">MONTHLY EST.</th>
              <th className="py-3 px-4 text-left font-bold uppercase tracking-wider">STATUS</th>
              <th className="py-3 px-4 text-center font-bold uppercase tracking-wider">ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {schedules
              .slice()
              .sort((a, b) => a.time.localeCompare(b.time))
              .map((sc) => (
                <tr
                  key={sc.id}
                  className="border-b border-slate-100 hover:bg-slate-50/70 transition-colors"
                >
                  <td className="py-3 px-4 font-bold text-slate-900 text-sm">
                    {sc.time}
                  </td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center gap-1 font-bold text-[10px] px-2 py-0.5 rounded-full bg-sky-50 text-sky-800 border border-sky-200">
                      {sc.period === 'NIGHT' ? (
                        <Moon size={11} />
                      ) : sc.period === 'AFTERNOON' ? (
                        <Sunset size={11} />
                      ) : (
                        <Sun size={11} />
                      )}
                      <span>{sc.period || 'MORNING'}</span>
                    </span>
                  </td>
                  <td className="py-3 px-4 font-display font-black text-slate-900">
                    {sc.medicineName ?? sc.medicineId}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center gap-1 font-bold text-[10px] px-2 py-0.5 rounded-full border ${
                        sc.mealTiming === 'BEFORE_FOOD'
                          ? 'bg-amber-50 text-amber-900 border-amber-200'
                          : 'bg-emerald-50 text-emerald-900 border-emerald-200'
                      }`}
                    >
                      <Utensils size={10} />
                      <span>{sc.mealTiming === 'BEFORE_FOOD' ? 'BEFORE FOOD' : 'AFTER FOOD'}</span>
                    </span>
                  </td>
                  <td className="py-3 px-4 font-bold text-slate-800">
                    SLOT #{sc.slotId}
                  </td>
                  <td className="py-3 px-4 text-slate-700 font-bold">
                    {sc.monthlyRequirement || sc.quantity * 30} tablets/mo
                  </td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => updateSchedule(sc.id, { enabled: !sc.enabled })}
                      className={`px-2.5 py-0.5 rounded-full border text-[9px] font-bold uppercase tracking-wider transition-all ${
                        sc.enabled
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-slate-100 text-slate-400 border-slate-200'
                      }`}
                    >
                      {sc.enabled ? 'ACTIVE' : 'SUSPENDED'}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleEdit(sc)}
                        className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-900"
                        title="Edit schedule"
                      >
                        <Edit2 size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeSchedule(sc.id)}
                        className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600"
                        title="Delete schedule"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>

        {schedules.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400 gap-2">
            <Calendar size={32} />
            <p className="font-sans text-sm">No scheduled events registered in timetable</p>
          </div>
        )}
      </div>
    </div>
  );
}
