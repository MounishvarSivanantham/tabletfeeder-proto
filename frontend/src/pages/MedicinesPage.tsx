import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Plus, Edit2, Trash2, Pill, CheckSquare, Square } from 'lucide-react';
import { useSimulation } from '../hooks/useSimulation';
import type { Medicine } from '../types';

const TABLET_TYPES = ['round', 'oval', 'capsule', 'oblong'];
const MONOCHROME_SWATCHES = ['#000000', '#262626', '#525252', '#737373', '#A3A3A3', '#FFFFFF'];

const emptyForm = (): Omit<Medicine, 'id'> => ({
  name: '',
  dosage: 1,
  unit: 'tablet',
  tabletType: 'round',
  color: '#000000',
  lowStockThreshold: 3,
  active: true,
});

export function MedicinesPage() {
  const { medicines, addMedicine, updateMedicine, removeMedicine } = useSimulation();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Medicine | null>(null);
  const [form, setForm] = useState(emptyForm());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      updateMedicine(editing.id, form);
    } else {
      addMedicine({ id: uuidv4(), ...form });
    }
    setShowForm(false);
    setEditing(null);
    setForm(emptyForm());
  };

  const handleEdit = (med: Medicine) => {
    setEditing(med);
    setForm({
      name: med.name,
      dosage: med.dosage,
      unit: med.unit,
      tabletType: med.tabletType,
      color: med.color,
      lowStockThreshold: med.lowStockThreshold,
      active: med.active,
    });
    setShowForm(true);
  };

  return (
    <div className="space-y-6 pb-12 select-none">
      {/* Page Header */}
      <div className="bg-white border-2 border-black p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#525252]">
              SECTION IV • FORMULARY ARCHIVE
            </span>
          </div>
          <h1 className="font-serif font-black text-3xl sm:text-4xl text-black tracking-tight uppercase">
            Pharmaceutical Formulary & Registry
          </h1>
          <p className="font-body italic text-sm text-[#525252] mt-1 max-w-3xl leading-relaxed">
            Prescription registry, dose specifications, and single-unit dimensional calibrations ({medicines.length} verified listings).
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
          <span>{showForm ? 'CLOSE REGISTRATION' : 'REGISTER MEDICINE'}</span>
        </button>
      </div>

      {/* Registration Form Panel */}
      {showForm && (
        <div className="bg-white border-2 border-black p-6 sm:p-8">
          <div className="flex items-center justify-between border-b-2 border-black pb-3 mb-5">
            <h2 className="font-serif font-black text-xl uppercase tracking-tight text-black">
              {editing ? 'EDIT FORMULARY ENTRY' : 'NEW REGISTRATION DOSSIER'}
            </h2>
            <span className="font-mono text-[10px] text-[#525252] uppercase font-bold">
              MANDATORY CALIBRATION
            </span>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs font-mono">
            <div className="md:col-span-2">
              <label className="label-mono block mb-1">Pharmaceutical Designation *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-monochrome w-full"
                placeholder="e.g. Paracetamol 500mg"
              />
            </div>

            <div>
              <label className="label-mono block mb-1">Unit Dosage Quantity</label>
              <input
                type="number"
                min={0.5}
                step={0.5}
                value={form.dosage}
                onChange={(e) => setForm({ ...form, dosage: parseFloat(e.target.value) })}
                className="input-monochrome w-full"
              />
            </div>

            <div>
              <label className="label-mono block mb-1">Pill Geometry Class</label>
              <select
                value={form.tabletType}
                onChange={(e) => setForm({ ...form, tabletType: e.target.value })}
                className="input-monochrome w-full cursor-pointer bg-white"
              >
                {TABLET_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t.toUpperCase()}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label-mono block mb-1.5">Monochrome Swatch Stamp</label>
              <div className="flex gap-2 items-center pt-1">
                {MONOCHROME_SWATCHES.map((c) => (
                  <button
                    type="button"
                    key={c}
                    onClick={() => setForm({ ...form, color: c })}
                    className={`w-7 h-7 border-2 transition-colors duration-100 ${
                      form.color === c
                        ? 'border-black outline outline-2 outline-black outline-offset-1'
                        : 'border-[#E5E5E5]'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="label-mono block mb-1">Low Stock Warning Threshold</label>
              <input
                type="number"
                min={1}
                value={form.lowStockThreshold}
                onChange={(e) => setForm({ ...form, lowStockThreshold: parseInt(e.target.value) })}
                className="input-monochrome w-full"
              />
            </div>

            <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-4 pt-4 border-t-2 border-black">
              <label className="flex items-center gap-2.5 cursor-pointer font-bold uppercase text-black">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                  className="hidden"
                />
                {form.active ? <CheckSquare size={16} strokeWidth={1.5} className="text-black" /> : <Square size={16} strokeWidth={1.5} />}
                <span>AUTHORIZE FOR AUTO-DISPENSE</span>
              </label>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="btn-secondary"
                >
                  CANCEL
                </button>
                <button type="submit" className="btn-primary">
                  {editing ? 'SAVE AMENDMENTS' : 'RECORD TO LEDGER'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Broadsheet Formulary Table */}
      <div className="bg-white border-2 border-black overflow-x-auto shadow-none">
        <table className="w-full text-xs font-mono border-collapse">
          <thead>
            <tr className="bg-white border-b-2 border-black text-black">
              <th className="py-3 px-4 text-left font-bold uppercase tracking-widest border-r-2 border-black w-14">
                SWATCH
              </th>
              <th className="py-3 px-4 text-left font-bold uppercase tracking-widest border-r-2 border-black">
                PHARMACEUTICAL NAME
              </th>
              <th className="py-3 px-4 text-left font-bold uppercase tracking-widest border-r-2 border-black">
                DOSAGE
              </th>
              <th className="py-3 px-4 text-left font-bold uppercase tracking-widest border-r-2 border-black">
                POCKET FORM
              </th>
              <th className="py-3 px-4 text-left font-bold uppercase tracking-widest border-r-2 border-black">
                MIN. THRESHOLD
              </th>
              <th className="py-3 px-4 text-left font-bold uppercase tracking-widest border-r-2 border-black">
                LEDGER STATUS
              </th>
              <th className="py-3 px-4 text-center font-bold uppercase tracking-widest w-28">
                ACTIONS
              </th>
            </tr>
          </thead>
          <tbody>
            {medicines.map((med) => (
              <tr
                key={med.id}
                className="border-b border-[#E5E5E5] hover:bg-[#F5F5F5] transition-colors duration-100"
              >
                <td className="py-3 px-4 border-r border-[#E5E5E5]">
                  <div
                    className="w-5 h-5 border-2 border-black"
                    style={{ backgroundColor: med.color }}
                  />
                </td>
                <td className="py-3 px-4 font-serif font-black text-sm text-black border-r border-[#E5E5E5]">
                  {med.name}
                </td>
                <td className="py-3 px-4 border-r border-[#E5E5E5] text-black">
                  {med.dosage} {med.unit.toUpperCase()}
                </td>
                <td className="py-3 px-4 uppercase border-r border-[#E5E5E5] text-[#525252]">
                  {med.tabletType}
                </td>
                <td className="py-3 px-4 border-r border-[#E5E5E5] font-bold text-black">
                  {med.lowStockThreshold} UNITS
                </td>
                <td className="py-3 px-4 border-r border-[#E5E5E5]">
                  <span
                    className={`inline-block px-2.5 py-0.5 border text-[10px] font-bold uppercase tracking-wider ${
                      med.active
                        ? 'bg-black text-white border-black'
                        : 'bg-white text-[#525252] border-[#E5E5E5]'
                    }`}
                  >
                    {med.active ? 'ACTIVE' : 'DE-LISTED'}
                  </span>
                </td>
                <td className="py-3 px-4 text-center">
                  <div className="flex items-center justify-center gap-3">
                    <button
                      onClick={() => handleEdit(med)}
                      className="p-1 border border-transparent hover:border-black hover:bg-black hover:text-white transition-colors duration-100"
                      title="Edit formulary specification"
                    >
                      <Edit2 size={13} strokeWidth={1.5} />
                    </button>
                    <button
                      onClick={() => removeMedicine(med.id)}
                      className="p-1 border border-transparent hover:border-black hover:bg-black hover:text-white transition-colors duration-100 text-[#525252]"
                      title="Expunge from ledger"
                    >
                      <Trash2 size={13} strokeWidth={1.5} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {medicines.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-[#525252] gap-2">
            <Pill size={32} strokeWidth={1.5} />
            <p className="font-serif italic text-sm">No pharmaceuticals recorded in current ledger</p>
          </div>
        )}
      </div>
    </div>
  );
}
