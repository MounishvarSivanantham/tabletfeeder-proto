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
    <div className="space-y-6 pb-12 select-none">
      {/* Header Banner */}
      <div className="bg-white border-2 border-black p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#525252] block">
            SECTION V • DISPENSING TIMETABLE
          </span>
          <h1 className="font-serif font-black text-3xl sm:text-4xl text-black tracking-tight uppercase">
            Automated Dose Timetable & Ledger
          </h1>
          <p className="font-body italic text-sm text-[#525252] mt-1 max-w-3xl leading-relaxed">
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
          <Plus size={14} strokeWidth={1.5} />
          <span>{showForm ? 'CLOSE SCHEDULE' : 'RECORD SCHEDULE'}</span>
        </button>
      </div>

      {/* Synchronized Master Timekeeper Bar */}
      <div className="bg-white border-2 border-black p-5 flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-2.5">
            <Clock size={16} strokeWidth={1.5} className="text-black" />
            <div>
              <span className="text-[10px] text-[#525252] block uppercase font-bold">MASTER TIME</span>
              <span className="font-bold text-lg text-black">{formattedTime}</span>
            </div>
          </div>
          <span className="text-xs text-[#525252] border-l-2 border-black pl-4">
            {formattedDate}
          </span>
        </div>

        {/* Speed Selector */}
        <div className="flex items-center border-2 border-black bg-white">
          <span className="px-3 py-1.5 text-[10px] text-white bg-black uppercase font-bold border-r border-black">
            RATE:
          </span>
          {SPEEDS.map((speed) => (
            <button
              key={speed}
              onClick={() => setSimulationSpeed(speed)}
              className={`px-3 py-1.5 transition-colors duration-100 border-r border-black last:border-r-0 font-bold ${
                settings.simulationSpeed === speed
                  ? 'bg-black text-white'
                  : 'text-black hover:bg-black hover:text-white'
              }`}
            >
              {speed}×
            </button>
          ))}
        </div>

        {/* Fast Forward Time Setting */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-[#525252] uppercase font-bold">ADJUST:</span>
          <input
            type="time"
            value={customTimeInput}
            onChange={(e) => setCustomTimeInput(e.target.value)}
            className="input-monochrome py-1 px-2.5 text-xs bg-white"
          />
          <button
            onClick={() => setCustomTime(customTimeInput)}
            className="btn-secondary min-h-[36px] py-1 px-3 text-xs"
          >
            SET TIME
          </button>
        </div>

        {/* Sequence Mode & Engine Run */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setMode(mode === 'AUTO' ? 'MANUAL' : 'AUTO')}
            className="border-2 border-black px-3.5 py-1.5 font-bold bg-white text-black hover:bg-black hover:text-white transition-colors duration-100"
          >
            MODE: {mode}
          </button>

          <button
            onClick={isRunning ? stopEngine : startEngine}
            className={`btn-base min-h-[36px] py-1 px-4 ${
              isRunning ? 'btn-primary' : 'btn-outline'
            }`}
          >
            {isRunning ? <><Pause size={13} strokeWidth={1.5} /> PAUSE</> : <><Play size={13} strokeWidth={1.5} /> RUN</>}
          </button>
        </div>
      </div>

      {/* Form Panel */}
      {showForm && (
        <div className="bg-white border-2 border-black p-6 sm:p-8">
          <div className="flex items-center justify-between border-b-2 border-black pb-3 mb-5">
            <h2 className="font-serif font-black text-xl uppercase tracking-tight text-black">
              {editing ? 'AMEND DISPENSING APPOINTMENT' : 'NEW REGULATED TIMETABLE ENTRY'}
            </h2>
            <span className="font-mono text-[10px] text-[#525252] uppercase font-bold">
              AUTOMATIC DISPENSE REGISTRY
            </span>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-5 text-xs font-mono">
            <div>
              <label className="label-mono block mb-1">Pharmaceutical Item *</label>
              <select
                required
                value={form.medicineId}
                onChange={(e) => setForm({ ...form, medicineId: e.target.value })}
                className="input-monochrome w-full cursor-pointer bg-white"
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
                className="input-monochrome w-full cursor-pointer bg-white"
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
                className="input-monochrome w-full bg-white"
              />
            </div>

            <div>
              <label className="label-mono block mb-1">Dose Count (Units)</label>
              <input
                type="number"
                min={1}
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: parseInt(e.target.value) })}
                className="input-monochrome w-full"
              />
            </div>

            <div>
              <label className="label-mono block mb-1">Cadence Frequency</label>
              <select
                value={form.frequency}
                onChange={(e) => setForm({ ...form, frequency: e.target.value as DoseSchedule['frequency'] })}
                className="input-monochrome w-full cursor-pointer bg-white"
              >
                <option value="DAILY">Daily Cadence</option>
                <option value="ONCE">Single Execution</option>
                <option value="MULTIPLE_DAILY">Multiple Times Daily</option>
              </select>
            </div>

            <div className="flex items-end justify-between">
              <label className="flex items-center gap-2 cursor-pointer font-bold uppercase mb-2 text-black">
                <input
                  type="checkbox"
                  checked={form.enabled}
                  onChange={(e) => setForm({ ...form, enabled: e.target.checked })}
                  className="accent-black"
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
      <div className="bg-white border-2 border-black overflow-x-auto shadow-none">
        <table className="w-full text-xs font-mono border-collapse">
          <thead>
            <tr className="bg-white border-b-2 border-black text-black">
              <th className="py-3 px-4 text-left font-bold uppercase tracking-widest border-r-2 border-black w-32">
                ACTUATION TIME
              </th>
              <th className="py-3 px-4 text-left font-bold uppercase tracking-widest border-r-2 border-black">
                PRESCRIBED MEDICINE
              </th>
              <th className="py-3 px-4 text-left font-bold uppercase tracking-widest border-r-2 border-black w-24">
                SLOT
              </th>
              <th className="py-3 px-4 text-left font-bold uppercase tracking-widest border-r-2 border-black w-24">
                UNITS
              </th>
              <th className="py-3 px-4 text-left font-bold uppercase tracking-widest border-r-2 border-black">
                CADENCE
              </th>
              <th className="py-3 px-4 text-left font-bold uppercase tracking-widest border-r-2 border-black w-32">
                LEDGER STATUS
              </th>
              <th className="py-3 px-4 text-center font-bold uppercase tracking-widest w-28">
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
                  className="border-b border-[#E5E5E5] hover:bg-[#F5F5F5] transition-colors duration-100"
                >
                  <td className="py-3 px-4 border-r border-[#E5E5E5] font-bold text-sm text-black">
                    {sc.time}
                  </td>
                  <td className="py-3 px-4 font-serif font-black text-sm text-black border-r border-[#E5E5E5]">
                    {sc.medicineName ?? sc.medicineId}
                  </td>
                  <td className="py-3 px-4 border-r border-[#E5E5E5] font-bold text-black">
                    SLOT {sc.slotId}
                  </td>
                  <td className="py-3 px-4 border-r border-[#E5E5E5] font-bold text-black">
                    {sc.quantity}
                  </td>
                  <td className="py-3 px-4 border-r border-[#E5E5E5] text-[#525252] uppercase">
                    {sc.frequency}
                  </td>
                  <td className="py-3 px-4 border-r border-[#E5E5E5]">
                    <button
                      onClick={() => updateSchedule(sc.id, { enabled: !sc.enabled })}
                      className={`px-2.5 py-0.5 border text-[10px] font-bold uppercase tracking-wider transition-colors duration-100 ${
                        sc.enabled
                          ? 'bg-black text-white border-black'
                          : 'bg-white text-[#525252] border-[#E5E5E5]'
                      }`}
                    >
                      {sc.enabled ? 'ACTIVE' : 'SUSPENDED'}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <div className="flex items-center justify-center gap-3">
                      <button
                        onClick={() => handleEdit(sc)}
                        className="p-1 border border-transparent hover:border-black hover:bg-black hover:text-white transition-colors duration-100"
                        title="Edit schedule"
                      >
                        <Edit2 size={13} strokeWidth={1.5} />
                      </button>
                      <button
                        onClick={() => removeSchedule(sc.id)}
                        className="p-1 border border-transparent hover:border-black hover:bg-black hover:text-white transition-colors duration-100 text-[#525252]"
                        title="Delete schedule"
                      >
                        <Trash2 size={13} strokeWidth={1.5} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>

        {schedules.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-[#525252] gap-2">
            <Calendar size={32} strokeWidth={1.5} />
            <p className="font-serif italic text-sm">No scheduled events registered in timetable</p>
          </div>
        )}
      </div>
    </div>
  );
}
