import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Plus, Edit2, Trash2, Pill, CheckSquare, Square } from 'lucide-react';
import { useSimulation } from '../hooks/useSimulation';
import type { Medicine } from '../types';

const TABLET_TYPES = ['round', 'oval', 'capsule', 'oblong'];
const COLORS = ['#111111', '#CC0000', '#525252', '#737373', '#A3A3A3', '#D4D4D0'];

const emptyForm = (): Omit<Medicine, 'id'> => ({
  name: '',
  dosage: 1,
  unit: 'tablet',
  tabletType: 'round',
  color: '#111111',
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
    <div className="space-y-4 pb-8 select-none">
      {/* Page Header */}
      <div className="bg-white border border-[#111111] p-5 hard-shadow-hover flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#CC0000]">
              SECTION IV • FORMULARY ARCHIVE
            </span>
          </div>
          <h2 className="font-serif font-black text-2xl text-[#111111] tracking-tight">
            Pharmaceutical Formulary & Registry
          </h2>
          <p className="font-serif italic text-xs text-[#525252] mt-0.5">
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
          <Plus size={14} />
          <span>{showForm ? 'CLOSE REGISTRATION' : 'REGISTER MEDICINE'}</span>
        </button>
      </div>

      {/* Registration Form Modal / Panel */}
      {showForm && (
        <div className="bg-white border border-[#111111] p-5 hard-shadow-hover">
          <div className="flex items-center justify-between border-b border-[#111111] pb-2 mb-4">
            <h3 className="font-serif font-bold text-sm uppercase tracking-widest text-[#111111]">
              {editing ? 'EDIT FORMULARY ENTRY' : 'NEW REGISTRATION DOSSIER'}
            </h3>
            <span className="font-mono text-[10px] text-[#737373] uppercase">MANDATORY CALIBRATION</span>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
            <div className="md:col-span-2">
              <label className="label-mono block mb-1">Pharmaceutical Designation *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-newsprint w-full"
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
                className="input-newsprint w-full"
              />
            </div>

            <div>
              <label className="label-mono block mb-1">Pill Geometry Class</label>
              <select
                value={form.tabletType}
                onChange={(e) => setForm({ ...form, tabletType: e.target.value })}
                className="input-newsprint w-full cursor-pointer"
              >
                {TABLET_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t.toUpperCase()}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label-mono block mb-1.5">Swatch Registry Stamp</label>
              <div className="flex gap-2 items-center pt-1">
                {COLORS.map((c) => (
                  <button
                    type="button"
                    key={c}
                    onClick={() => setForm({ ...form, color: c })}
                    className={`w-6 h-6 border transition-all ${
                      form.color === c
                        ? 'border-[#111111] ring-2 ring-[#CC0000] ring-offset-1'
                        : 'border-[#111111]'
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
                className="input-newsprint w-full"
              />
            </div>

            <div className="md:col-span-2 flex items-center justify-between pt-3 border-t border-[#E5E5E0]">
              <label className="flex items-center gap-2 cursor-pointer font-bold uppercase text-[#111111]">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                  className="hidden"
                />
                {form.active ? <CheckSquare size={16} className="text-[#CC0000]" /> : <Square size={16} />}
                <span>AUTHORIZE FOR AUTO-DISPENSE</span>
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
                  {editing ? 'SAVE AMENDMENTS' : 'RECORD TO LEDGER'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Broadsheet Formulary Table */}
      <div className="bg-white border border-[#111111] overflow-x-auto hard-shadow-hover">
        <table className="w-full text-xs font-mono border-collapse">
          <thead>
            <tr className="bg-[#F9F9F7] border-b-2 border-[#111111] text-[#111111]">
              <th className="py-2.5 px-3 text-left font-bold uppercase tracking-widest border-r border-[#111111] w-12">
                SWATCH
              </th>
              <th className="py-2.5 px-3 text-left font-bold uppercase tracking-widest border-r border-[#111111]">
                PHARMACEUTICAL NAME
              </th>
              <th className="py-2.5 px-3 text-left font-bold uppercase tracking-widest border-r border-[#111111]">
                DOSAGE
              </th>
              <th className="py-2.5 px-3 text-left font-bold uppercase tracking-widest border-r border-[#111111]">
                POCKET FORM
              </th>
              <th className="py-2.5 px-3 text-left font-bold uppercase tracking-widest border-r border-[#111111]">
                MIN. THRESHOLD
              </th>
              <th className="py-2.5 px-3 text-left font-bold uppercase tracking-widest border-r border-[#111111]">
                LEDGER STATUS
              </th>
              <th className="py-2.5 px-3 text-center font-bold uppercase tracking-widest w-24">
                ACTIONS
              </th>
            </tr>
          </thead>
          <tbody>
            {medicines.map((med) => (
              <tr
                key={med.id}
                className="border-b border-[#E5E5E0] hover:bg-[#F9F9F7] transition-colors"
              >
                <td className="py-2.5 px-3 border-r border-[#E5E5E0]">
                  <div
                    className="w-4 h-4 border border-[#111111]"
                    style={{ backgroundColor: med.color }}
                  />
                </td>
                <td className="py-2.5 px-3 font-serif font-bold text-sm text-[#111111] border-r border-[#E5E5E0]">
                  {med.name}
                </td>
                <td className="py-2.5 px-3 border-r border-[#E5E5E0]">
                  {med.dosage} {med.unit.toUpperCase()}
                </td>
                <td className="py-2.5 px-3 uppercase border-r border-[#E5E5E0] text-[#525252]">
                  {med.tabletType}
                </td>
                <td className="py-2.5 px-3 border-r border-[#E5E5E0] font-bold">
                  {med.lowStockThreshold} UNITS
                </td>
                <td className="py-2.5 px-3 border-r border-[#E5E5E0]">
                  <span
                    className={`inline-block px-2 py-0.5 border text-[10px] font-bold uppercase tracking-wider ${
                      med.active
                        ? 'bg-[#111111] text-[#F9F9F7] border-[#111111]'
                        : 'bg-[#F5F5F5] text-[#737373] border-[#737373]'
                    }`}
                  >
                    {med.active ? 'ACTIVE' : 'DE-LISTED'}
                  </span>
                </td>
                <td className="py-2.5 px-3 text-center">
                  <div className="flex items-center justify-center gap-3">
                    <button
                      onClick={() => handleEdit(med)}
                      className="text-[#111111] hover:text-[#CC0000] transition-colors"
                      title="Edit formulary specification"
                    >
                      <Edit2 size={13} />
                    </button>
                    <button
                      onClick={() => removeMedicine(med.id)}
                      className="text-[#737373] hover:text-[#CC0000] transition-colors"
                      title="Expunge from ledger"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {medicines.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-[#737373] gap-2">
            <Pill size={32} />
            <p className="font-serif italic text-sm">No pharmaceuticals recorded in current ledger</p>
          </div>
        )}
      </div>
    </div>
  );
}
