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
    <div className="space-y-6 pb-12 select-none">
      {/* Header Banner */}
      <div className="bg-white border-2 border-black p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#525252] block">
            SECTION VI • WAREHOUSE & STOCK LEDGER
          </span>
          <h1 className="font-serif font-black text-3xl sm:text-4xl text-black tracking-tight uppercase">
            Carousel Inventory Ledger
          </h1>
          <p className="font-body italic text-sm text-[#525252] mt-1 max-w-3xl leading-relaxed">
            Real-time tracking across all 10 radial storage columns ({totalTablets} of {capacity} maximum capacity stocked).
          </p>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs">
          <div className="border-2 border-black px-4 py-2 bg-white">
            <span className="text-[#525252] text-[10px] block uppercase">EMPTY COLUMNS</span>
            <span className={`font-black text-sm ${emptySlotsCount > 0 ? 'bg-black text-white px-1.5' : 'text-black'}`}>
              {emptySlotsCount} OF 10
            </span>
          </div>
          <div className="border-2 border-black px-4 py-2 bg-white">
            <span className="text-[#525252] text-[10px] block uppercase">LOW RESERVE</span>
            <span className={`font-black text-sm ${lowStockCount > 0 ? 'bg-black text-white px-1.5' : 'text-black'}`}>
              {lowStockCount} OF 10
            </span>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 10 Slot Grid (2 Cols) */}
        <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-5 gap-3.5 content-start">
          {slots.map((slot) => {
            const fillPct = (slot.quantity / slot.capacity) * 100;
            const med = medicines.find((m) => m.id === slot.medicineId);
            const isEmpty = slot.quantity === 0;
            const isLow = slot.lowStock;

            return (
              <div
                key={slot.id}
                className={`p-4 border-2 flex flex-col justify-between min-h-[170px] transition-colors duration-100 ${
                  isEmpty
                    ? 'border-black bg-white text-black'
                    : isLow
                    ? 'border-2 border-black bg-white text-black'
                    : 'border-black bg-white text-black hover:bg-black hover:text-white group'
                }`}
              >
                <div>
                  <div className="flex justify-between items-center border-b border-[#E5E5E5] group-hover:border-white/30 pb-2 mb-2">
                    <span className="font-mono text-xs font-black uppercase tracking-widest">
                      SLOT {slot.id}
                    </span>
                    {isEmpty ? (
                      <span className="font-mono text-[9px] font-black bg-black text-white px-1.5 py-0.5">
                        EMPTY
                      </span>
                    ) : isLow ? (
                      <span className="font-mono text-[9px] font-black border border-black px-1.5 py-0.5">
                        LOW
                      </span>
                    ) : (
                      <span className="font-mono text-[10px] text-[#525252] group-hover:text-white/80">
                        {Math.round(fillPct)}%
                      </span>
                    )}
                  </div>

                  {/* Sharp 0px Border-Radius Progress Bar */}
                  <div className="h-2 w-full border border-black bg-white group-hover:border-white overflow-hidden my-2">
                    <div
                      className={`h-full transition-all duration-100 ${
                        isEmpty ? 'bg-transparent' : 'bg-black group-hover:bg-white'
                      }`}
                      style={{ width: `${fillPct}%` }}
                    />
                  </div>

                  <div className="flex items-baseline gap-1.5 mt-2">
                    <span className={`font-serif text-3xl font-black ${isEmpty ? 'text-[#A3A3A3]' : ''}`}>
                      {slot.quantity}
                    </span>
                    <span className="font-mono text-[10px] text-[#525252] group-hover:text-white/70">
                      / {slot.capacity}
                    </span>
                  </div>
                </div>

                <div className="mt-3 pt-2 border-t border-[#E5E5E5] group-hover:border-white/30 font-body italic text-xs truncate text-[#525252] group-hover:text-white/80">
                  {med ? med.name : 'Unassigned Slot'}
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Sidebar: Refill Station & Audit Summary (1 Col) */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          {/* Refill Card */}
          <div className="bg-white border-2 border-black p-6 select-none">
            <div className="flex items-center gap-2 border-b-2 border-black pb-2.5 mb-4">
              <RefreshCw size={15} strokeWidth={1.5} className="text-black" />
              <h2 className="font-serif font-black text-xs uppercase tracking-widest text-black">
                REPLENISHMENT STATION
              </h2>
            </div>

            <form onSubmit={handleRefill} className="space-y-4 text-xs font-mono">
              <div>
                <label className="label-mono block mb-1">Target Compartment</label>
                <select
                  value={refillSlotId}
                  onChange={(e) => setRefillSlotId(parseInt(e.target.value))}
                  className="input-monochrome w-full cursor-pointer bg-white"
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
                  className="input-monochrome w-full cursor-pointer bg-white"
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
                  className="input-monochrome w-full"
                />
              </div>

              <button
                type="submit"
                className="btn-primary w-full flex items-center justify-center gap-2 mt-3"
              >
                <RefreshCw size={14} strokeWidth={1.5} />
                <span>RESTOCK COMPARTMENT</span>
              </button>
            </form>
          </div>

          {/* Audit Ledger Summary */}
          <div className="bg-white border-2 border-black p-6 select-none">
            <div className="flex items-center gap-2 border-b-2 border-black pb-2.5 mb-4">
              <Package size={15} strokeWidth={1.5} className="text-black" />
              <span className="font-serif font-black text-xs uppercase tracking-widest text-black">
                STORAGE AUDIT
              </span>
            </div>

            <div className="space-y-2 text-xs font-mono">
              <div className="flex justify-between items-baseline border-b border-[#E5E5E5] pb-1.5">
                <span className="text-[#525252]">CURRENT TABLETS:</span>
                <span className="font-bold text-black">{totalTablets}</span>
              </div>
              <div className="flex justify-between items-baseline border-b border-[#E5E5E5] pb-1.5">
                <span className="text-[#525252]">TOTAL CAPACITY:</span>
                <span className="font-bold text-black">{capacity}</span>
              </div>
              <div className="flex justify-between items-baseline border-b border-[#E5E5E5] pb-1.5">
                <span className="text-[#525252]">EMPTY COLUMNS:</span>
                <span className={`font-bold ${emptySlotsCount > 0 ? 'bg-black text-white px-1' : 'text-black'}`}>
                  {emptySlotsCount}
                </span>
              </div>
              <div className="flex justify-between items-baseline pt-0.5">
                <span className="text-[#525252]">LOW RESERVES:</span>
                <span className={`font-bold ${lowStockCount > 0 ? 'bg-black text-white px-1' : 'text-black'}`}>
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
