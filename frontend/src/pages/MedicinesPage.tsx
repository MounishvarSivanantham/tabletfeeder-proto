import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Plus, Edit2, Trash2, Pill } from 'lucide-react';
import { useSimulation } from '../hooks/useSimulation';
import type { Medicine } from '../types';

const TABLET_TYPES = ['round', 'oval', 'capsule', 'oblong'];
const COLORS = ['#4ade80', '#60a5fa', '#f472b6', '#fb923c', '#a78bfa', '#34d399', '#fbbf24'];

const emptyForm = (): Omit<Medicine, 'id'> => ({
  name: '', dosage: 1, unit: 'tablet', tabletType: 'round',
  color: '#4ade80', lowStockThreshold: 3, active: true,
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
    setShowForm(false); setEditing(null); setForm(emptyForm());
  };

  const handleEdit = (med: Medicine) => {
    setEditing(med);
    setForm({ name: med.name, dosage: med.dosage, unit: med.unit, tabletType: med.tabletType, color: med.color, lowStockThreshold: med.lowStockThreshold, active: med.active });
    setShowForm(true);
  };

  return (
    <div className="h-full flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-100">Medicine Management</h2>
          <p className="text-xs text-slate-500">{medicines.length} medicines registered</p>
        </div>
        <button onClick={() => { setEditing(null); setForm(emptyForm()); setShowForm(true); }} className="btn-primary flex items-center gap-2">
          <Plus size={14} /> Add Medicine
        </button>
      </div>

      {showForm && (
        <div className="panel-card">
          <h3 className="text-sm font-bold text-slate-200 mb-3">{editing ? 'Edit Medicine' : 'New Medicine'}</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="label-mono block mb-1">Name *</label>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full bg-panel-700 border border-panel-600 rounded px-3 py-2 text-sm text-slate-200 focus:border-blue-500 outline-none"
                placeholder="Medicine name" />
            </div>
            <div>
              <label className="label-mono block mb-1">Dosage</label>
              <input type="number" min={0.5} step={0.5} value={form.dosage}
                onChange={(e) => setForm({ ...form, dosage: parseFloat(e.target.value) })}
                className="w-full bg-panel-700 border border-panel-600 rounded px-3 py-2 text-sm text-slate-200 focus:border-blue-500 outline-none" />
            </div>
            <div>
              <label className="label-mono block mb-1">Tablet Type</label>
              <select value={form.tabletType} onChange={(e) => setForm({ ...form, tabletType: e.target.value })}
                className="w-full bg-panel-700 border border-panel-600 rounded px-3 py-2 text-sm text-slate-200 focus:border-blue-500 outline-none">
                {TABLET_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="label-mono block mb-1">Color</label>
              <div className="flex gap-2 flex-wrap">
                {COLORS.map((c) => (
                  <button type="button" key={c}
                    onClick={() => setForm({ ...form, color: c })}
                    className={`w-6 h-6 rounded-full border-2 transition-transform ${
                      form.color === c ? 'border-white scale-110' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
            <div>
              <label className="label-mono block mb-1">Low Stock Threshold</label>
              <input type="number" min={1} value={form.lowStockThreshold}
                onChange={(e) => setForm({ ...form, lowStockThreshold: parseInt(e.target.value) })}
                className="w-full bg-panel-700 border border-panel-600 rounded px-3 py-2 text-sm text-slate-200 focus:border-blue-500 outline-none" />
            </div>
            <div className="col-span-2 flex items-center gap-3">
              <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
                <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="accent-blue-500" />
                Active
              </label>
              <div className="ml-auto flex gap-2">
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">{editing ? 'Update' : 'Add'}</button>
              </div>
            </div>
          </form>
        </div>
      )}

      <div className="panel-card flex-1 overflow-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-panel-600">
              {['Color', 'Name', 'Dosage', 'Type', 'Low Stock Threshold', 'Status', 'Actions'].map((h) => (
                <th key={h} className="text-left label-mono py-2 px-2">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {medicines.map((med) => (
              <tr key={med.id} className="border-b border-panel-700 hover:bg-panel-700/30 transition-colors">
                <td className="py-2 px-2"><div className="w-5 h-5 rounded-full" style={{ backgroundColor: med.color }} /></td>
                <td className="py-2 px-2 font-medium text-slate-200">{med.name}</td>
                <td className="py-2 px-2 font-mono text-slate-300">{med.dosage} {med.unit}</td>
                <td className="py-2 px-2 text-slate-400">{med.tabletType}</td>
                <td className="py-2 px-2 font-mono text-slate-400">{med.lowStockThreshold}</td>
                <td className="py-2 px-2">
                  <span className={`status-indicator border ${
                    med.active ? 'bg-green-400/10 text-green-400 border-green-400/20' : 'bg-slate-700 text-slate-500 border-slate-600'
                  }`}>{med.active ? 'ACTIVE' : 'INACTIVE'}</span>
                </td>
                <td className="py-2 px-2">
                  <div className="flex gap-2">
                    <button onClick={() => handleEdit(med)} className="text-slate-400 hover:text-blue-400 transition-colors"><Edit2 size={14} /></button>
                    <button onClick={() => removeMedicine(med.id)} className="text-slate-400 hover:text-red-400 transition-colors"><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {medicines.length === 0 && (
          <div className="flex flex-col items-center gap-2 py-12 text-slate-500">
            <Pill size={36} />
            <p className="text-sm">No medicines registered</p>
          </div>
        )}
      </div>
    </div>
  );
}
