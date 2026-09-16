import { useState } from 'react';
import { Sliders, RotateCcw, CheckCircle2, Cpu, Clock, Gauge, ShieldCheck } from 'lucide-react';
import { useSimulation } from '../hooks/useSimulation';
import type { SimulationSpeed } from '../types';

const SPEEDS: SimulationSpeed[] = [1, 10, 60, 600];

const FACTORY_DEFAULTS = {
  simulationSpeed: 1 as SimulationSpeed,
  useRealTime: false,
  motorRPM: 10,
  stepsPerRevolution: 200,
  microstepping: 16,
  acceleration: 0.5,
  sensorDelay: 200,
  slotCapacity: 10,
};

export function SettingsPage() {
  const { settings, updateSettings } = useSimulation();
  const [showResetNotice, setShowResetNotice] = useState(false);

  const handleReset = () => {
    updateSettings(FACTORY_DEFAULTS);
    setShowResetNotice(true);
    setTimeout(() => setShowResetNotice(false), 3000);
  };

  const microstepAngle = (
    360 /
    ((settings.stepsPerRevolution || 200) * (settings.microstepping || 16))
  ).toFixed(4);
  const revTime = (60 / (settings.motorRPM || 10)).toFixed(2);

  return (
    <div className="space-y-4 pb-8 select-none">
      {/* Header Banner */}
      <div className="bg-white border border-[#111111] p-5 hard-shadow-hover flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#CC0000]">
            SECTION X • CALIBRATION & SYSTEM MECHANICS
          </span>
          <h2 className="font-serif font-black text-2xl text-[#111111] tracking-tight">
            Mechanical & Simulation Calibration Ledger
          </h2>
          <p className="font-serif italic text-xs text-[#525252] mt-0.5">
            Fine-tuning of stepper kinematics, optical gate debounce latencies, and temporal simulation pacing.
          </p>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 font-mono text-xs flex-wrap">
          <div className="border border-[#111111] px-3 py-1 bg-[#F9F9F7]">
            <span className="text-[#737373] text-[10px] block">SIM CADENCE</span>
            <span className="font-bold text-[#111111]">×{settings.simulationSpeed} SPEED</span>
          </div>
          <div className="border border-[#111111] px-3 py-1 bg-[#F9F9F7]">
            <span className="text-[#737373] text-[10px] block">CHRONOMETRY</span>
            <span className="font-bold text-[#111111]">
              {settings.useRealTime ? 'HOST RTC' : 'SYNTHETIC'}
            </span>
          </div>
          <div className="border border-[#111111] px-3 py-1 bg-[#F9F9F7]">
            <span className="text-[#737373] text-[10px] block">TOTAL RES</span>
            <span className="font-bold text-[#111111]">
              {(settings.stepsPerRevolution || 200) * (settings.microstepping || 16)} S/R
            </span>
          </div>
        </div>
      </div>

      {/* Main Content Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Panel 10-A: Simulation Cadence & Chronometry */}
        <div className="bg-white border border-[#111111] p-5 hard-shadow-hover flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-[#111111] pb-3 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 border border-[#111111] bg-[#111111] text-[#F9F9F7] flex items-center justify-center">
                  <Clock size={15} />
                </div>
                <div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#737373] block">
                    PARAM GROUP 10-A
                  </span>
                  <h3 className="font-serif font-black text-lg text-[#111111]">
                    Simulation Pacing & Chronometry
                  </h3>
                </div>
              </div>
            </div>

            <div className="space-y-5">
              {/* Simulation Speed */}
              <div>
                <label className="font-mono text-xs font-bold uppercase tracking-wider text-[#111111] block mb-2">
                  Temporal Acceleration Multiplier
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {SPEEDS.map((speed) => {
                    const isActive = settings.simulationSpeed === speed;
                    return (
                      <button
                        key={speed}
                        type="button"
                        onClick={() => updateSettings({ simulationSpeed: speed })}
                        className={`py-2 px-3 border text-xs font-mono font-bold tracking-wider transition-all ${
                          isActive
                            ? 'bg-[#111111] text-[#F9F9F7] border-[#111111]'
                            : 'bg-transparent text-[#111111] border-[#111111] hover:bg-neutral-100'
                        }`}
                      >
                        ×{speed}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-2 p-2.5 bg-[#F9F9F7] border border-[#E5E5E0] font-mono text-[11px] text-[#525252]">
                  {settings.simulationSpeed === 1 && '×1: True real-time pace. 1 elapsed second = 1 simulation second.'}
                  {settings.simulationSpeed === 10 && '×10: Moderate acceleration. 1 minute elapsed simulates 10 minutes.'}
                  {settings.simulationSpeed === 60 && '×60: Hourly compression. 1 minute elapsed simulates 1 full hour.'}
                  {settings.simulationSpeed === 600 && '×600: Maximum audit cadence. 24 hours elapsed in ~2.4 minutes.'}
                </div>
              </div>

              {/* Real-time sync checkbox */}
              <div className="border border-[#111111] p-3.5 bg-[#F9F9F7]">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.useRealTime}
                    onChange={(e) => updateSettings({ useRealTime: e.target.checked })}
                    className="mt-0.5 accent-[#111111] w-4 h-4 rounded-none cursor-pointer"
                  />
                  <div>
                    <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#111111] block">
                      Synchronize with Physical Host Clock (RTC)
                    </span>
                    <span className="font-serif italic text-xs text-[#525252] block mt-0.5">
                      When enabled, event dispatch and schedule alarms lock strictly to your machine's system time.
                    </span>
                  </div>
                </label>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#E5E5E0] flex items-center justify-between text-[11px] font-mono text-[#737373]">
            <span>ENGINE: DETERMINISTIC DISCRETE-TICK</span>
            <span>CLOCK STATE: {settings.useRealTime ? 'HOST LOCKED' : 'INTERNAL TICKS'}</span>
          </div>
        </div>

        {/* Panel 10-B: Stepper Motor Kinematics */}
        <div className="bg-white border border-[#111111] p-5 hard-shadow-hover flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-[#111111] pb-3 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 border border-[#111111] bg-[#111111] text-[#F9F9F7] flex items-center justify-center">
                  <Gauge size={15} />
                </div>
                <div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#737373] block">
                    PARAM GROUP 10-B
                  </span>
                  <h3 className="font-serif font-black text-lg text-[#111111]">
                    Stepper Motor Kinematics (ST-200)
                  </h3>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Motor RPM */}
              <div className="space-y-1">
                <label className="font-mono text-xs font-bold uppercase tracking-wider text-[#111111] block">
                  Motor Speed (RPM)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={settings.motorRPM}
                    onChange={(e) => updateSettings({ motorRPM: Math.max(1, parseInt(e.target.value) || 1) })}
                    className="w-full border-b-2 border-[#111111] bg-transparent px-2 py-1.5 font-mono text-sm text-[#111111] focus:bg-[#F0F0EE] outline-none"
                  />
                  <span className="font-mono text-xs text-[#737373]">RPM</span>
                </div>
                <span className="font-mono text-[10px] text-[#737373] block">Range: 1 — 60 RPM</span>
              </div>

              {/* Steps per revolution */}
              <div className="space-y-1">
                <label className="font-mono text-xs font-bold uppercase tracking-wider text-[#111111] block">
                  Base Steps / Rev
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={100}
                    max={400}
                    step={100}
                    value={settings.stepsPerRevolution}
                    onChange={(e) => updateSettings({ stepsPerRevolution: Math.max(100, parseInt(e.target.value) || 200) })}
                    className="w-full border-b-2 border-[#111111] bg-transparent px-2 py-1.5 font-mono text-sm text-[#111111] focus:bg-[#F0F0EE] outline-none"
                  />
                  <span className="font-mono text-xs text-[#737373]">S/R</span>
                </div>
                <span className="font-mono text-[10px] text-[#737373] block">1.8° Step Angle (200 Std)</span>
              </div>

              {/* Microstepping */}
              <div className="space-y-1">
                <label className="font-mono text-xs font-bold uppercase tracking-wider text-[#111111] block">
                  Microstepping Divisor
                </label>
                <select
                  value={settings.microstepping}
                  onChange={(e) => updateSettings({ microstepping: parseInt(e.target.value) })}
                  className="w-full border-b-2 border-[#111111] bg-transparent px-2 py-1.5 font-mono text-sm text-[#111111] focus:bg-[#F0F0EE] outline-none cursor-pointer"
                >
                  {[1, 2, 4, 8, 16, 32].map((v) => (
                    <option key={v} value={v}>
                      ×{v} Interpolation
                    </option>
                  ))}
                </select>
                <span className="font-mono text-[10px] text-[#737373] block">Sinusoidal current driver</span>
              </div>

              {/* Acceleration */}
              <div className="space-y-1">
                <label className="font-mono text-xs font-bold uppercase tracking-wider text-[#111111] block">
                  Ramp Acceleration
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={0.1}
                    max={5}
                    step={0.1}
                    value={settings.acceleration}
                    onChange={(e) => updateSettings({ acceleration: parseFloat(e.target.value) || 0.5 })}
                    className="w-full border-b-2 border-[#111111] bg-transparent px-2 py-1.5 font-mono text-sm text-[#111111] focus:bg-[#F0F0EE] outline-none"
                  />
                  <span className="font-mono text-xs text-[#737373]">rad/s²</span>
                </div>
                <span className="font-mono text-[10px] text-[#737373] block">Trapezoidal profile</span>
              </div>
            </div>
          </div>

          {/* Derived Kinematics Readout */}
          <div className="mt-4 pt-3 border-t border-[#E5E5E0] grid grid-cols-2 gap-2 font-mono text-[11px] bg-[#F9F9F7] p-2.5 border border-[#E5E5E0]">
            <div>
              <span className="text-[#737373] block">ANGULAR RESOLUTION:</span>
              <span className="font-bold text-[#111111]">{microstepAngle}° / step</span>
            </div>
            <div>
              <span className="text-[#737373] block">FULL REVOLUTION:</span>
              <span className="font-bold text-[#111111]">{revTime}s @ {settings.motorRPM} RPM</span>
            </div>
          </div>
        </div>

        {/* Panel 10-C: Optical Sensing & Tolerances */}
        <div className="bg-white border border-[#111111] p-5 hard-shadow-hover flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-[#111111] pb-3 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 border border-[#111111] bg-[#111111] text-[#F9F9F7] flex items-center justify-center">
                  <Sliders size={15} />
                </div>
                <div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#737373] block">
                    PARAM GROUP 10-C
                  </span>
                  <h3 className="font-serif font-black text-lg text-[#111111]">
                    Photogate Timing & Volumetrics
                  </h3>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Sensor Delay */}
              <div className="space-y-1">
                <label className="font-mono text-xs font-bold uppercase tracking-wider text-[#111111] block">
                  Debounce Latency (ms)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    max={2000}
                    step={50}
                    value={settings.sensorDelay}
                    onChange={(e) => updateSettings({ sensorDelay: Math.max(0, parseInt(e.target.value) || 0) })}
                    className="w-full border-b-2 border-[#111111] bg-transparent px-2 py-1.5 font-mono text-sm text-[#111111] focus:bg-[#F0F0EE] outline-none"
                  />
                  <span className="font-mono text-xs text-[#737373]">MS</span>
                </div>
                <span className="font-mono text-[10px] text-[#737373] block">Anti-chatter filter delay</span>
              </div>

              {/* Slot Capacity */}
              <div className="space-y-1">
                <label className="font-mono text-xs font-bold uppercase tracking-wider text-[#111111] block">
                  Chamber Volumetric Limit
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={5}
                    max={20}
                    value={settings.slotCapacity}
                    onChange={(e) => updateSettings({ slotCapacity: Math.max(5, parseInt(e.target.value) || 10) })}
                    className="w-full border-b-2 border-[#111111] bg-transparent px-2 py-1.5 font-mono text-sm text-[#111111] focus:bg-[#F0F0EE] outline-none"
                  />
                  <span className="font-mono text-xs text-[#737373]">UNITS</span>
                </div>
                <span className="font-mono text-[10px] text-[#737373] block">Tablets per radial column</span>
              </div>
            </div>

            {/* Note & Architectural Spec */}
            <div className="mt-4 p-3 bg-[#F9F9F7] border border-[#E5E5E0]">
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#111111] block mb-1">
                SIGNAL CONDITIONING NOTES:
              </span>
              <p className="font-serif italic text-xs text-[#525252] leading-relaxed">
                The optical drop sensor operates on an active-low transit interrupt. Debounce latency ensures multiple rapid beam breaks during a single tablet tumble are registered as exactly one unit dispensation.
              </p>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#E5E5E0] flex items-center justify-between text-[11px] font-mono text-[#737373]">
            <span>GATE SENSOR: OPTO-TRANSISTOR 940NM</span>
            <span>HYSTERESIS: HARDWARE SCHMITT TRIGGER</span>
          </div>
        </div>

        {/* Panel 10-D: Architecture Specifications Ledger & Reset */}
        <div className="bg-white border border-[#111111] p-5 hard-shadow-hover flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-[#111111] pb-3 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 border border-[#111111] bg-[#111111] text-[#F9F9F7] flex items-center justify-center">
                  <Cpu size={15} />
                </div>
                <div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#737373] block">
                    ARCHIVE RECORD • STF-120
                  </span>
                  <h3 className="font-serif font-black text-lg text-[#111111]">
                    Hardware Architecture Colophon
                  </h3>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-mono text-[#111111] border border-[#111111] px-2 py-0.5 bg-[#F9F9F7]">
                <ShieldCheck size={13} />
                <span>SPECIFIED</span>
              </div>
            </div>

            {/* Specifications Table */}
            <div className="border border-[#111111] divide-y divide-[#E5E5E0] text-xs font-mono">
              {[
                { label: 'RADIAL SLOTS', value: '10 Fixed Columns (01–10)' },
                { label: 'INDEX PITCH ANGLE', value: '36.000° per slot (2π / 10)' },
                { label: 'CONTROLLER INTERFACE', value: 'SimulationHardware (ESP32-S3)' },
                { label: 'PROTOCOL & REVISION', value: 'FeederHardware v1.2 (UART @ 115200)' },
                { label: 'DISPENSE ARCHITECTURE', value: 'Gravity-fed Drop Chute & Gate Pawl' },
                { label: 'FRAME METALLURGY', value: 'Zero-Radius 304 Stainless Broadsheet' },
              ].map(({ label, value }) => (
                <div key={label} className="p-2.5 flex items-center justify-between bg-white hover:bg-neutral-100">
                  <span className="text-[#737373] text-[11px]">{label}</span>
                  <span className="font-bold text-[#111111] text-right">{value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Reset Action */}
          <div className="mt-4 pt-3 border-t border-[#E5E5E0]">
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-2 border border-[#111111] bg-transparent text-[#111111] hover:bg-[#111111] hover:text-[#F9F9F7] text-xs font-mono font-bold uppercase tracking-widest transition-all flex items-center gap-2"
              >
                <RotateCcw size={13} />
                <span>Restore Factory Calibration</span>
              </button>

              {showResetNotice && (
                <div className="flex items-center gap-1.5 font-mono text-xs text-[#111111] bg-[#F9F9F7] border border-[#111111] px-2.5 py-1 animate-pulse">
                  <CheckCircle2 size={13} className="text-[#CC0000]" />
                  <span>DEFAULTS APPLIED</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

