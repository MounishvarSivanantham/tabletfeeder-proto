import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Plus, Edit2, Trash2, Calendar, Play, Pause, Clock } from 'lucide-react';
import { useSimulation } from '../hooks/useSimulation';
import { useRTC } from '../hooks/useRTC';
import type { DoseSchedule, SimulationSpeed } from '../types';

const SPEEDS: SimulationSpeed[] = [1, 10, 60, 600];

const emptyForm = (): Omit<DoseSchedule, 'id'> => ({
  medicineId: '',
  slotId: 1,
  time: '08:00',
  quantity: 1,
  frequency: 'DAILY',
  enabled: true,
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
      quantity: sc.quantity,
      frequency: sc.frequency,
      enabled: sc.enabled,
    });
    setShowForm(true);
  };

  return (
    <div className="space-y-4 pb-8 select-none">
      {/* Header Banner */}
      <div className="bg-white border border-[#111111] p-5 hard-shadow-hover flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#CC0000]">
            SECTION V • DISPENSING TIMETABLE
          </span>
          <h2 className="font-serif font-black text-2xl text-[#111111] tracking-tight">
            Automated Dose Timetable & Ledger
          </h2>
          <p className="font-serif italic text-xs text-[#525252] mt-0.5">
            Chronological medication delivery schedule and real-time clock synchronization ({schedules.filter((s) => s.enabled).length} active events).
          </p>
        </div>

        <button
          onClick={() => {
            setEditing(null);
            setForm(emptyForm());
            setShowForm(!showForm);
          }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={14} />
          <span>{showForm ? 'CLOSE SCHEDULE' : 'RECORD SCHEDULE'}</span>
        </button>
      </div>

      {/* Synchronized Master Timekeeper Bar */}
      <div className="bg-white border border-[#111111] p-4 hard-shadow-hover flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Clock size={16} className="text-[#CC0000]" />
            <div>
              <span className="text-[10px] text-[#737373] block uppercase">MASTER TIME</span>
              <span className="font-bold text-base text-[#111111]">{formattedTime}</span>
            </div>
          </div>
          <span className="text-[10px] text-[#525252] border-l border-[#E5E5E0] pl-3">
            {formattedDate}
          </span>
        </div>

        {/* Speed Selector */}
        <div className="flex items-center border border-[#111111] bg-[#F9F9F7]">
          <span className="px-2 py-1 text-[10px] text-[#737373] uppercase border-r border-[#111111]">
            RATE:
          </span>
          {SPEEDS.map((speed) => (
            <button
              key={speed}
              onClick={() => setSimulationSpeed(speed)}
              className={`px-2.5 py-1 transition-colors border-r border-[#111111] last:border-r-0 font-bold ${
                settings.simulationSpeed === speed
                  ? 'bg-[#111111] text-[#F9F9F7]'
                  : 'text-[#111111] hover:bg-[#E5E5E0]'
              }`}
            >
              {speed}×
            </button>
          ))}
        </div>

        {/* Fast Forward Time Setting */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-[#737373] uppercase">ADJUST CLOCK:</span>
          <input
            type="time"
            value={customTimeInput}
            onChange={(e) => setCustomTimeInput(e.target.value)}
            className="input-newsprint py-1 px-2 text-xs"
          />
          <button
            onClick={() => setCustomTime(customTimeInput)}
            className="btn-secondary min-h-[30px] py-1 px-3 text-[11px]"
          >
            SET TIME
          </button>
        </div>

        {/* Sequence Mode & Engine Run */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMode(mode === 'AUTO' ? 'MANUAL' : 'AUTO')}
            className="border border-[#111111] px-3 py-1 font-bold bg-[#F9F9F7] text-[#111111]"
          >
            MODE: {mode}
          </button>

          <button
            onClick={isRunning ? stopEngine : startEngine}
            className={`btn-base min-h-[32px] py-1 px-3 ${
              isRunning ? 'btn-primary' : 'btn-outline'
            }`}
          >
            {isRunning ? <><Pause size={12} /> PAUSE</> : <><Play size={12} /> RUN</>}
          </button>
        </div>
      </div>

      {/* Form Panel */}
      {showForm && (
        <div className="bg-white border border-[#111111] p-5 hard-shadow-hover">
          <div className="flex items-center justify-between border-b border-[#111111] pb-2 mb-4">
            <h3 className="font-serif font-bold text-sm uppercase tracking-widest text-[#111111]">
              {editing ? 'AMEND DISPENSING APPOINTMENT' : 'NEW REGULATED TIMETABLE ENTRY'}
            </h3>
            <span className="font-mono text-[10px] text-[#737373] uppercase">AUTOMATIC DISPENSE REGISTRY</span>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
            <div>
              <label className="label-mono block mb-1">Pharmaceutical Item *</label>
              <select
                required
                value={form.medicineId}
                onChange={(e) => setForm({ ...form, medicineId: e.target.value })}
                className="input-newsprint w-full cursor-pointer"
              >
                <option value="">Select medicine...</option>
                {medicines
                  .filter((m) => m.active)
                  .map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="label-mono block mb-1">Assigned Radial Slot</label>
              <select
                value={form.slotId}
                onChange={(e) => setForm({ ...form, slotId: parseInt(e.target.value) })}
                className="input-newsprint w-full cursor-pointer"
              >
                {slots.map((s) => (
                  <option key={s.id} value={s.id}>
                    Slot {s.id} ({s.medicineName || 'Unassigned'})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label-mono block mb-1">Actuation Time (24h)</label>
              <input
                type="time"
                required
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                className="input-newsprint w-full"
              />
            </div>

            <div>
              <label className="label-mono block mb-1">Dose Count (Units)</label>
              <input
                type="number"
                min={1}
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: parseInt(e.target.value) })}
                className="input-newsprint w-full"
              />
            </div>

            <div>
              <label className="label-mono block mb-1">Cadence Frequency</label>
              <select
                value={form.frequency}
                onChange={(e) => setForm({ ...form, frequency: e.target.value as DoseSchedule['frequency'] })}
                className="input-newsprint w-full cursor-pointer"
              >
                <option value="DAILY">Daily Cadence</option>
                <option value="ONCE">Single Execution</option>
                <option value="MULTIPLE_DAILY">Multiple Times Daily</option>
              </select>
            </div>

            <div className="flex items-end justify-between">
              <label className="flex items-center gap-2 cursor-pointer font-bold uppercase mb-2">
                <input
                  type="checkbox"
                  checked={form.enabled}
                  onChange={(e) => setForm({ ...form, enabled: e.target.checked })}
                  className="accent-[#111111]"
                />
                <span>ENABLE SCHEDULE</span>
              </label>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="btn-secondary"
                >
                  CANCEL
                </button>
                <button type="submit" className="btn-primary">
                  {editing ? 'CONFIRM UPDATE' : 'ENTER SCHEDULE'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Broadsheet Timetable */}
      <div className="bg-white border border-[#111111] overflow-x-auto hard-shadow-hover">
        <table className="w-full text-xs font-mono border-collapse">
          <thead>
            <tr className="bg-[#F9F9F7] border-b-2 border-[#111111] text-[#111111]">
              <th className="py-2.5 px-3 text-left font-bold uppercase tracking-widest border-r border-[#111111] w-28">
                ACTUATION TIME
              </th>
              <th className="py-2.5 px-3 text-left font-bold uppercase tracking-widest border-r border-[#111111]">
                PRESCRIBED MEDICINE
              </th>
              <th className="py-2.5 px-3 text-left font-bold uppercase tracking-widest border-r border-[#111111] w-20">
                SLOT
              </th>
              <th className="py-2.5 px-3 text-left font-bold uppercase tracking-widest border-r border-[#111111] w-20">
                UNITS
              </th>
              <th className="py-2.5 px-3 text-left font-bold uppercase tracking-widest border-r border-[#111111]">
                CADENCE
              </th>
              <th className="py-2.5 px-3 text-left font-bold uppercase tracking-widest border-r border-[#111111] w-28">
                LEDGER STATUS
              </th>
              <th className="py-2.5 px-3 text-center font-bold uppercase tracking-widest w-24">
                ACTIONS
              </th>
            </tr>
          </thead>
          <tbody>
            {schedules
              .slice()
              .sort((a, b) => a.time.localeCompare(b.time))
              .map((sc) => (
                <tr
                  key={sc.id}
                  className="border-b border-[#E5E5E0] hover:bg-[#F9F9F7] transition-colors"
                >
                  <td className="py-2.5 px-3 border-r border-[#E5E5E0] font-bold text-sm text-[#111111]">
                    {sc.time}
                  </td>
                  <td className="py-2.5 px-3 font-serif font-bold text-sm text-[#111111] border-r border-[#E5E5E0]">
                    {sc.medicineName ?? sc.medicineId}
                  </td>
                  <td className="py-2.5 px-3 border-r border-[#E5E5E0] font-bold">
                    SLOT {sc.slotId}
                  </td>
                  <td className="py-2.5 px-3 border-r border-[#E5E5E0] font-bold">
                    {sc.quantity}
                  </td>
                  <td className="py-2.5 px-3 border-r border-[#E5E5E0] text-[#525252] uppercase">
                    {sc.frequency}
                  </td>
                  <td className="py-2.5 px-3 border-r border-[#E5E5E0]">
                    <button
                      onClick={() => updateSchedule(sc.id, { enabled: !sc.enabled })}
                      className={`px-2 py-0.5 border text-[10px] font-bold uppercase tracking-wider ${
                        sc.enabled
                          ? 'bg-[#111111] text-[#F9F9F7] border-[#111111]'
                          : 'bg-[#F5F5F5] text-[#737373] border-[#737373]'
                      }`}
                    >
                      {sc.enabled ? 'ACTIVE' : 'SUSPENDED'}
                    </button>
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <div className="flex items-center justify-center gap-3">
                      <button
                        onClick={() => handleEdit(sc)}
                        className="text-[#111111] hover:text-[#CC0000] transition-colors"
                        title="Edit schedule"
                      >
                        <Edit2 size={13} />
                      </button>
                      <button
                        onClick={() => removeSchedule(sc.id)}
                        className="text-[#737373] hover:text-[#CC0000] transition-colors"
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
          <div className="flex flex-col items-center justify-center py-16 text-[#737373] gap-2">
            <Calendar size={32} />
            <p className="font-serif italic text-sm">No scheduled events registered in timetable</p>
          </div>
        )}
      </div>
    </div>
  );
}
