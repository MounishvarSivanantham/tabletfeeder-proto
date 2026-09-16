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
    <div className="bg-white border border-[#111111] p-4 select-none hard-shadow-hover">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#111111] pb-2 mb-3">
        <div className="flex items-center gap-1.5">
          <AlertTriangle size={14} className="text-[#CC0000]" />
          <span className="font-serif font-bold text-xs uppercase tracking-widest text-[#111111]">
            HAZARD INJECTION
          </span>
        </div>
        {anyFault && (
          <span className="font-mono text-[10px] font-bold bg-[#CC0000] text-white px-2 py-0.5 animate-pulse">
            FAULT ENGAGED
          </span>
        )}
      </div>

      {/* Toggles */}
      <div className="grid grid-cols-1 gap-1.5">
        {faultButtons.map(({ key, label, icon: Icon, active }) => (
          <button
            key={key}
            onClick={() => injectFault(key)}
            className={`flex items-center justify-between px-3 py-2 border text-xs font-mono font-bold uppercase tracking-wider transition-all ${
              active
                ? 'bg-[#CC0000] border-[#CC0000] text-white'
                : 'bg-[#F9F9F7] border-[#111111] text-[#111111] hover:bg-[#111111] hover:text-white'
            }`}
          >
            <div className="flex items-center gap-2">
              <Icon size={13} />
              <span>{label}</span>
            </div>
            <span className="text-[10px]">{active ? 'ACTIVE' : 'SIMULATE'}</span>
          </button>
        ))}
      </div>

      {/* Clear Faults */}
      <button
        onClick={clearFaults}
        disabled={!anyFault}
        className="btn-secondary w-full mt-3 flex items-center justify-center gap-2 text-xs"
      >
        <XCircle size={13} />
        <span>CLEAR ALL HAZARDS</span>
      </button>
    </div>
  );
}

