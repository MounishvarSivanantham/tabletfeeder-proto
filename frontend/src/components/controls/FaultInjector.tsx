import { useSimulation } from '../../hooks/useSimulation';
import { AlertTriangle, XCircle, Zap, Radio, Cpu, Package } from 'lucide-react';

export function FaultInjector() {
  const { injectFault, clearFaults, faults } = useSimulation();

  const faultButtons = [
    { key: 'jam' as const, label: 'Mechanical Jam', icon: Package, active: faults.jamFault },
    { key: 'sensor' as const, label: 'Sensor Dropout', icon: Radio, active: faults.sensorFault },
    { key: 'motor' as const, label: 'Stepper Stall', icon: Cpu, active: faults.motorFault },
    { key: 'missedDetection' as const, label: 'Missed Detection', icon: Zap, active: faults.missedDetectionFault },
    { key: 'multipleTablets' as const, label: 'Multi-Tablet Feed', icon: AlertTriangle, active: faults.multipleTabletFault },
  ];

  const anyFault = Object.values(faults).some(Boolean);

  return (
    <div className="bg-white border-2 border-black p-5 select-none shadow-none">
      {/* Header */}
      <div className="flex items-center justify-between border-b-2 border-black pb-2.5 mb-3.5">
        <div className="flex items-center gap-2">
          <AlertTriangle size={15} strokeWidth={1.5} className="text-black" />
          <span className="font-serif font-black text-xs uppercase tracking-widest text-black">
            HAZARD INJECTION
          </span>
        </div>
        {anyFault && (
          <span className="font-mono text-[10px] font-black bg-black text-white border border-black px-2 py-0.5">
            [ FAULT ENGAGED ]
          </span>
        )}
      </div>

      {/* Toggles */}
      <div className="grid grid-cols-1 gap-2">
        {faultButtons.map(({ key, label, icon: Icon, active }) => (
          <button
            key={key}
            onClick={() => injectFault(key)}
            className={`flex items-center justify-between px-3.5 py-2.5 border text-xs font-mono font-bold uppercase tracking-wider transition-colors duration-100 ${
              active
                ? 'bg-black border-2 border-black text-white'
                : 'bg-white border-black text-black hover:bg-black hover:text-white'
            }`}
          >
            <div className="flex items-center gap-2">
              <Icon size={14} strokeWidth={1.5} />
              <span>{label}</span>
            </div>
            <span className="text-[10px] font-mono">
              {active ? '● ACTIVE' : '○ SIMULATE'}
            </span>
          </button>
        ))}
      </div>

      {/* Clear Faults */}
      <button
        onClick={clearFaults}
        disabled={!anyFault}
        className="btn-secondary w-full mt-4 flex items-center justify-center gap-2 text-xs"
      >
        <XCircle size={14} strokeWidth={1.5} />
        <span>CLEAR ALL HAZARDS</span>
      </button>
    </div>
  );
}
