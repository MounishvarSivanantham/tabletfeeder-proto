import { useSimulation } from '../hooks/useSimulation';
import { SensorCard } from '../components/cards/SensorCard';
import { FaultInjector } from '../components/controls/FaultInjector';
import { Radio, AlertOctagon, FileText } from 'lucide-react';

export function SensorsPage() {
  const { sensors, faults } = useSimulation();

  return (
    <div className="space-y-6 pb-12 select-none">
      {/* Header Banner */}
      <div className="bg-white border-2 border-black p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#525252] block">
            SECTION VII • SENSOR MATRIX & TELEMETRY
          </span>
          <h1 className="font-serif font-black text-3xl sm:text-4xl text-black tracking-tight uppercase">
            Opto-Mechanical Sensor Diagnostics
          </h1>
          <p className="font-body italic text-sm text-[#525252] mt-1 max-w-3xl leading-relaxed">
            Continuous 60Hz telemetry registers across optical drop gates, Hall-effect zero sensors, and rotary stall detectors.
          </p>
        </div>

        <div className="flex items-center gap-2.5 font-mono text-xs border-2 border-black px-4 py-2 bg-white">
          <Radio size={14} strokeWidth={1.5} className="text-black" />
          <span className="font-bold text-black uppercase">60 FPS TELEMETRY SYNC</span>
        </div>
      </div>

      {/* Main Content Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Sensor Cards & Fault Matrix */}
        <div className="lg:col-span-2 space-y-6">
          {/* 4 Sensor Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
          <div className="bg-white border-2 border-black p-6 select-none">
            <div className="flex items-center justify-between border-b-2 border-black pb-3 mb-4">
              <div className="flex items-center gap-2">
                <AlertOctagon size={16} strokeWidth={1.5} className="text-black" />
                <h2 className="font-serif font-black text-xs uppercase tracking-widest text-black">
                  DIAGNOSTIC FAULT REGISTRATION MATRIX
                </h2>
              </div>
              <span className="font-mono text-[10px] text-[#525252] uppercase font-bold">5 MONITORED VECTORS</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {Object.entries(faults).map(([key, val]) => (
                <div
                  key={key}
                  className={`flex flex-col items-center justify-center p-3 border-2 text-center transition-colors duration-100 ${
                    val
                      ? 'border-black bg-black text-white'
                      : 'border-black bg-white text-black'
                  }`}
                >
                  <span
                    className={`w-2.5 h-2.5 mb-2 border ${
                      val ? 'bg-white border-white' : 'bg-black border-black'
                    }`}
                  />
                  <span className="text-[9px] font-mono uppercase tracking-tight">
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </span>
                  <span className="font-mono text-xs font-black mt-1">
                    {val ? '[FAULT]' : 'NOMINAL'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Sidebar: Hazard Injector & Technical Standards */}
        <div className="space-y-6">
          <FaultInjector />

          <div className="bg-white border-2 border-black p-6 select-none">
            <div className="flex items-center gap-2 border-b-2 border-black pb-2.5 mb-3.5">
              <FileText size={15} strokeWidth={1.5} className="text-black" />
              <span className="font-serif font-black text-xs uppercase tracking-widest text-black">
                OPERATOR STANDARDS
              </span>
            </div>

            <ul className="text-xs font-body leading-relaxed text-[#525252] space-y-2.5 list-none">
              <li className="flex items-start gap-2">
                <span className="font-mono text-black font-bold">■</span>
                <span>Telemetry registers sample at 60Hz animation cadence.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-mono text-black font-bold">■</span>
                <span>Active faults suppress automatic schedule execution immediately.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-mono text-black font-bold">■</span>
                <span>Optical drop sensor failure triggers emergency zeroing protocol.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-mono text-black font-bold">■</span>
                <span>Hardware faults must be cleared before re-initiating auto sequence.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
