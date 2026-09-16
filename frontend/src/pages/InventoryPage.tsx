import { useState } from 'react';
import { RefreshCw, Package } from 'lucide-react';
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
  const emptySlotsCount = slots.filter((s) => s.quantity === 0).length;
  const lowStockCount = slots.filter((s) => s.lowStock).length;

  return (
    <div className="space-y-4 pb-8 select-none">
      {/* Header Banner */}
      <div className="bg-white border border-[#111111] p-5 hard-shadow-hover flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#CC0000]">
            SECTION VI • WAREHOUSE & STOCK LEDGER
          </span>
          <h2 className="font-serif font-black text-2xl text-[#111111] tracking-tight">
            Carousel Inventory Ledger
          </h2>
          <p className="font-serif italic text-xs text-[#525252] mt-0.5">
            Real-time tracking across all 10 radial storage columns ({totalTablets} of {capacity} maximum capacity stocked).
          </p>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs">
          <div className="border border-[#111111] px-3 py-1 bg-[#F9F9F7]">
            <span className="text-[#737373] text-[10px] block">EMPTY COLUMNS</span>
            <span className={`font-bold ${emptySlotsCount > 0 ? 'text-[#CC0000]' : 'text-[#111111]'}`}>
              {emptySlotsCount} OF 10
            </span>
          </div>
          <div className="border border-[#111111] px-3 py-1 bg-[#F9F9F7]">
            <span className="text-[#737373] text-[10px] block">LOW RESERVE</span>
            <span className={`font-bold ${lowStockCount > 0 ? 'text-[#CC0000]' : 'text-[#111111]'}`}>
              {lowStockCount} OF 10
            </span>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 10 Slot Grid (2 Cols) */}
        <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-5 gap-3 content-start">
          {slots.map((slot) => {
            const fillPct = (slot.quantity / slot.capacity) * 100;
            const med = medicines.find((m) => m.id === slot.medicineId);
            const isEmpty = slot.quantity === 0;
            const isLow = slot.lowStock;

            return (
              <div
                key={slot.id}
                className={`bg-white border p-4 hard-shadow-hover flex flex-col justify-between min-h-[160px] ${
                  isEmpty
                    ? 'border-[#CC0000]'
                    : isLow
                    ? 'border-[#111111]'
                    : 'border-[#111111]'
                }`}
              >
                <div>
                  <div className="flex justify-between items-center border-b border-[#E5E5E0] pb-1.5 mb-2">
                    <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#111111]">
                      SLOT {slot.id}
                    </span>
                    {isEmpty ? (
                      <span className="font-mono text-[9px] font-bold bg-[#CC0000] text-white px-1.5 py-0.2">
                        EMPTY
                      </span>
                    ) : isLow ? (
                      <span className="font-mono text-[9px] font-bold text-[#CC0000] border border-[#CC0000] px-1 py-0.2">
                        LOW
                      </span>
                    ) : (
                      <span className="font-mono text-[9px] text-[#737373]">
                        {Math.round(fillPct)}%
                      </span>
                    )}
                  </div>

                  {/* Sharp 0px Border-Radius Progress Bar */}
                  <div className="h-2 w-full border border-[#111111] bg-[#F5F5F5] overflow-hidden my-2">
                    <div
                      className={`h-full transition-all duration-300 ${
                        isEmpty ? 'bg-transparent' : isLow ? 'bg-[#CC0000]' : 'bg-[#111111]'
                      }`}
                      style={{ width: `${fillPct}%` }}
                    />
                  </div>

                  <div className="flex items-baseline gap-1 mt-2">
                    <span className={`font-serif text-3xl font-black ${isEmpty ? 'text-[#A3A3A3]' : 'text-[#111111]'}`}>
                      {slot.quantity}
                    </span>
                    <span className="font-mono text-[10px] text-[#737373]">/ {slot.capacity}</span>
                  </div>
                </div>

                <div className="mt-3 pt-2 border-t border-[#E5E5E0] font-serif italic text-xs truncate text-[#525252]">
                  {med ? med.name : 'Unassigned Slot'}
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Sidebar: Refill Station & Audit Summary (1 Col) */}
        <div className="lg:col-span-1 flex flex-col gap-4">
          {/* Refill Card */}
          <div className="bg-white border border-[#111111] p-4 hard-shadow-hover select-none">
            <div className="flex items-center gap-2 border-b border-[#111111] pb-2 mb-3">
              <RefreshCw size={14} className="text-[#111111]" />
              <h3 className="font-serif font-bold text-xs uppercase tracking-widest text-[#111111]">
                REPLENISHMENT STATION
              </h3>
            </div>

            <form onSubmit={handleRefill} className="space-y-3 text-xs font-mono">
              <div>
                <label className="label-mono block mb-1">Target Compartment</label>
                <select
                  value={refillSlotId}
                  onChange={(e) => setRefillSlotId(parseInt(e.target.value))}
                  className="input-newsprint w-full cursor-pointer"
                >
                  {slots.map((s) => (
                    <option key={s.id} value={s.id}>
                      Slot {s.id} ({s.quantity} tablets)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label-mono block mb-1">Pharmaceutical Item</label>
                <select
                  value={refillMedicineId}
                  onChange={(e) => setRefillMedicineId(e.target.value)}
                  className="input-newsprint w-full cursor-pointer"
                >
                  <option value="">Maintain Current Item</option>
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
                <label className="label-mono block mb-1">Quantity to Inject (Max 10)</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={refillQuantity}
                  onChange={(e) => setRefillQuantity(parseInt(e.target.value))}
                  className="input-newsprint w-full"
                />
              </div>

              <button
                type="submit"
                className="btn-primary w-full flex items-center justify-center gap-2 mt-2"
              >
                <RefreshCw size={14} />
                <span>RESTOCK COMPARTMENT</span>
              </button>
            </form>
          </div>

          {/* Audit Ledger Summary */}
          <div className="bg-white border border-[#111111] p-4 hard-shadow-hover select-none">
            <div className="flex items-center gap-2 border-b border-[#111111] pb-2 mb-3">
              <Package size={14} className="text-[#111111]" />
              <span className="font-serif font-bold text-xs uppercase tracking-widest text-[#111111]">
                STORAGE AUDIT
              </span>
            </div>

            <div className="space-y-1.5 text-xs font-mono">
              <div className="flex justify-between items-baseline border-b border-dashed border-[#E5E5E0] pb-1">
                <span className="text-[#737373]">CURRENT TABLETS:</span>
                <span className="font-bold text-[#111111]">{totalTablets}</span>
              </div>
              <div className="flex justify-between items-baseline border-b border-dashed border-[#E5E5E0] pb-1">
                <span className="text-[#737373]">TOTAL CAPACITY:</span>
                <span className="font-bold text-[#111111]">{capacity}</span>
              </div>
              <div className="flex justify-between items-baseline border-b border-dashed border-[#E5E5E0] pb-1">
                <span className="text-[#737373]">EMPTY COLUMNS:</span>
                <span className={`font-bold ${emptySlotsCount > 0 ? 'text-[#CC0000]' : 'text-[#111111]'}`}>
                  {emptySlotsCount}
                </span>
              </div>
              <div className="flex justify-between items-baseline">
                <span className="text-[#737373]">LOW RESERVES:</span>
                <span className={`font-bold ${lowStockCount > 0 ? 'text-[#CC0000]' : 'text-[#111111]'}`}>
                  {lowStockCount}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
