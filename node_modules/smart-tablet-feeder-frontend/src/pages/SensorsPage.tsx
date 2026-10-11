import { useSimulation } from '../hooks/useSimulation';
import { SensorCard } from '../components/cards/SensorCard';
import { FaultInjector } from '../components/controls/FaultInjector';
import { Radio, AlertOctagon, FileText } from 'lucide-react';

export function SensorsPage() {
  const { sensors, faults } = useSimulation();

  return (
    <div className="space-y-4 pb-8 select-none">
      {/* Header Banner */}
      <div className="bg-white border border-[#111111] p-5 hard-shadow-hover flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#CC0000]">
            SECTION VII • SENSOR MATRIX & TELEMETRY
          </span>
          <h2 className="font-serif font-black text-2xl text-[#111111] tracking-tight">
            Opto-Mechanical Sensor Diagnostics
          </h2>
          <p className="font-serif italic text-xs text-[#525252] mt-0.5">
            Continuous 60Hz telemetry registers across optical drop gates, Hall-effect zero sensors, and rotary stall detectors.
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs border border-[#111111] px-3 py-1.5 bg-[#F9F9F7]">
          <Radio size={14} className="text-[#CC0000] animate-pulse" />
          <span className="font-bold text-[#111111]">60 FPS TELEMETRY SYNC</span>
        </div>
      </div>

      {/* Main Content Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left 2 Cols: Sensor Cards & Fault Matrix */}
        <div className="lg:col-span-2 space-y-4">
          {/* 4 Sensor Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <SensorCard
              label="HOME ZERO SENSOR (HALL-EFFECT)"
              value={sensors.home}
              description="Magnetic index confirms carousel alignment with physical home zero reference."
            />
            <SensorCard
              label="DISPENSE DROP SENSOR (PHOTOELECTRIC)"
              value={sensors.tabletDetected}
              description="Infrared beam confirms physical transit of tablet down collection chute."
            />
            <SensorCard
              label="SLOT OCCUPANCY SENSOR (OPTICAL)"
              value={sensors.slotOccupied}
              description="Confirms whether current indexed compartment contains a physical tablet."
            />
            <SensorCard
              label="ROTARY JAM DETECTOR (TORQUE / STALL)"
              value={sensors.jammed}
              description="Continuous feedback monitoring stepper stall and mechanical obstruction."
            />
          </div>

          {/* Active Fault Diagnostic Matrix */}
          <div className="bg-white border border-[#111111] p-4 hard-shadow-hover select-none">
            <div className="flex items-center justify-between border-b border-[#111111] pb-2 mb-3">
              <div className="flex items-center gap-2">
                <AlertOctagon size={14} className="text-[#111111]" />
                <span className="font-serif font-bold text-xs uppercase tracking-widest text-[#111111]">
                  DIAGNOSTIC FAULT REGISTRATION MATRIX
                </span>
              </div>
              <span className="font-mono text-[10px] text-[#737373] uppercase">5 MONITORED VECTORS</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
              {Object.entries(faults).map(([key, val]) => (
                <div
                  key={key}
                  className={`flex flex-col items-center justify-center p-2.5 border text-center transition-all ${
                    val
                      ? 'border-[#CC0000] bg-[#CC0000] text-white'
                      : 'border-[#111111] bg-[#F9F9F7] text-[#111111]'
                  }`}
                >
                  <span
                    className={`w-2 h-2 mb-1.5 ${
                      val ? 'bg-white animate-pulse' : 'bg-[#111111]'
                    }`}
                  />
                  <span className="text-[9px] font-mono uppercase tracking-tight">
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </span>
                  <span className="font-mono text-[11px] font-bold mt-1">
                    {val ? 'FAULT' : 'NORMAL'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Sidebar: Hazard Injector & Technical Standards */}
        <div className="space-y-4">
          <FaultInjector />

          <div className="bg-white border border-[#111111] p-4 hard-shadow-hover select-none">
            <div className="flex items-center gap-2 border-b border-[#111111] pb-2 mb-2.5">
              <FileText size={14} className="text-[#111111]" />
              <span className="font-serif font-bold text-xs uppercase tracking-widest text-[#111111]">
                OPERATOR STANDARDS
              </span>
            </div>

            <ul className="text-xs font-serif leading-relaxed text-[#525252] space-y-2 list-none">
              <li className="flex items-start gap-1.5">
                <span className="font-mono text-[#CC0000] font-bold">•</span>
                <span>Telemetry registers sample at 60Hz animation cadence.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="font-mono text-[#CC0000] font-bold">•</span>
                <span>Active faults suppress automatic schedule execution immediately.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="font-mono text-[#CC0000] font-bold">•</span>
                <span>Optical drop sensor failure triggers emergency zeroing protocol.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="font-mono text-[#CC0000] font-bold">•</span>
                <span>Hardware faults must be cleared before re-initiating auto sequence.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
