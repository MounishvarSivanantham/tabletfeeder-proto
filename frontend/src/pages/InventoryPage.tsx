import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useSimulation } from '../hooks/useSimulation';

export function InventoryPage() {
  const { slots, medicines, refillSlot } = useSimulation();
  const [refillSlotId, setRefillSlotId] = useState(1);
  const [refillMedicineId, setRefillMedicineId] = useState('');
  const [refillQuantity, setRefillQuantity] = useState(5);

  const handleRefill = (e: React.FormEvent) => {
    e.preventDefault();
    refillSlot(refillSlotId, refillMedicineId || undefined, refillQuantity);
  };

  const totalTablets = slots.reduce((s, slot) => s + slot.quantity, 0);
  const capacity = slots.reduce((s, slot) => s + slot.capacity, 0);

  return (
    <div className="h-full flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-bold text-slate-100">Inventory Management</h2>
        <p className="text-xs text-slate-500">{totalTablets} / {capacity} tablets across 10 slots</p>
      </div>
      <div className="flex gap-4 flex-1 min-h-0">
        <div className="flex-1 grid grid-cols-2 md:grid-cols-5 gap-3 content-start">
          {slots.map((slot) => {
            const fillPct = (slot.quantity / slot.capacity) * 100;
            const med = medicines.find((m) => m.id === slot.medicineId);
            return (
              <div key={slot.id} className={`panel-card flex flex-col gap-2 border ${
                slot.quantity === 0 ? 'border-slate-700' : slot.lowStock ? 'border-orange-500/40' : 'border-panel-600'
              }`}>
                <div className="flex justify-between items-center">
                  <span className="label-mono">SLOT {slot.id}</span>
                  {slot.lowStock && <span className="text-xs text-orange-400 font-mono">LOW</span>}
                  {slot.quantity === 0 && <span className="text-xs text-slate-500 font-mono">EMPTY</span>}
                </div>
                <div className="h-2 bg-panel-700 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${fillPct}%`, backgroundColor: slot.quantity === 0 ? '#374151' : slot.lowStock ? '#ea580c' : med?.color ?? '#3b82f6' }} />
                </div>
                <div className="text-2xl font-bold font-mono" style={{ color: slot.quantity === 0 ? '#4b5563' : med?.color ?? '#3b82f6' }}>
                  {slot.quantity}
                </div>
                <div className="text-xs text-slate-500">{med ? med.name : <span className="italic">Empty slot</span>}</div>
              </div>
            );
          })}
        </div>
        <div className="w-56 shrink-0">
          <div className="panel-card">
            <div className="flex items-center gap-2 mb-4">
              <RefreshCw size={14} className="text-blue-400" />
              <h3 className="text-sm font-bold text-slate-200">Refill Slot</h3>
            </div>
            <form onSubmit={handleRefill} className="space-y-3">
              <div>
                <label className="label-mono block mb-1">Slot</label>
                <select value={refillSlotId} onChange={(e) => setRefillSlotId(parseInt(e.target.value))}
                  className="w-full bg-panel-700 border border-panel-600 rounded px-3 py-2 text-sm text-slate-200 focus:border-blue-500 outline-none">
                  {slots.map((s) => <option key={s.id} value={s.id}>Slot {s.id} ({s.quantity})</option>)}
                </select>
              </div>
              <div>
                <label className="label-mono block mb-1">Medicine</label>
                <select value={refillMedicineId} onChange={(e) => setRefillMedicineId(e.target.value)}
                  className="w-full bg-panel-700 border border-panel-600 rounded px-3 py-2 text-sm text-slate-200 focus:border-blue-500 outline-none">
                  <option value="">Keep current</option>
                  {medicines.filter((m) => m.active).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label-mono block mb-1">Quantity</label>
                <input type="number" min={1} max={10} value={refillQuantity}
                  onChange={(e) => setRefillQuantity(parseInt(e.target.value))}
                  className="w-full bg-panel-700 border border-panel-600 rounded px-3 py-2 text-sm text-slate-200 focus:border-blue-500 outline-none" />
              </div>
              <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2">
                <RefreshCw size={14} /> REFILL
              </button>
            </form>
          </div>
          <div className="panel-card mt-3">
            <div className="label-mono mb-3">Summary</div>
            <div className="space-y-1.5">
              {[
                { label: 'Total tablets', value: totalTablets, color: 'text-slate-200' },
                { label: 'Capacity', value: capacity, color: 'text-slate-200' },
                { label: 'Empty slots', value: slots.filter((s) => s.quantity === 0).length, color: 'text-yellow-400' },
                { label: 'Low stock', value: slots.filter((s) => s.lowStock).length, color: 'text-orange-400' },
              ].map(({ label, value, color }) => (
                <div key={label} className="flex justify-between text-xs">
                  <span className="text-slate-500">{label}</span>
                  <span className={`font-mono ${color}`}>{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
