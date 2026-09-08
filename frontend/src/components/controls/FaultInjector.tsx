import { useSimulation } from '../../hooks/useSimulation';
import { AlertTriangle, XCircle, Zap, Radio, Cpu, Package } from 'lucide-react';

export function FaultInjector() {
  const { injectFault, clearFaults, faults } = useSimulation();

  const faultButtons = [
    { key: 'jam' as const, label: 'Simulate Jam', icon: Package, active: faults.jamFault, activeColor: 'text-red-400' },
    { key: 'sensor' as const, label: 'Simulate Sensor Failure', icon: Radio, active: faults.sensorFault, activeColor: 'text-red-400' },
    { key: 'motor' as const, label: 'Simulate Motor Failure', icon: Cpu, active: faults.motorFault, activeColor: 'text-red-400' },
    { key: 'missedDetection' as const, label: 'Simulate Missed Detection', icon: Zap, active: faults.missedDetectionFault, activeColor: 'text-yellow-400' },
    { key: 'multipleTablets' as const, label: 'Simulate Multiple Tablets', icon: AlertTriangle, active: faults.multipleTabletFault, activeColor: 'text-red-500' },
  ];

  const anyFault = Object.values(faults).some(Boolean);

  return (
    <div className="panel-card">
      <div className="flex items-center gap-2 mb-3">
        <AlertTriangle size={14} className="text-yellow-400" />
        <span className="text-sm font-medium text-yellow-400">Fault Injection</span>
        {anyFault && (
          <span className="ml-auto text-xs bg-red-600/20 text-red-400 border border-red-600/30 px-2 py-0.5 rounded font-mono">FAULTS ACTIVE</span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-2">
        {faultButtons.map(({ key, label, icon: Icon, active, activeColor }) => (
          <button
            key={key}
            onClick={() => injectFault(key)}
            className={`flex items-center gap-2 px-3 py-2 rounded-md text-xs font-medium border transition-colors ${
              active
                ? `${activeColor} bg-red-600/10 border-red-600/30`
                : 'text-slate-400 border-panel-600 hover:border-yellow-600/40 hover:text-yellow-400'
            }`}
          >
            <Icon size={12} />
            {label}
            {active && <span className="ml-auto">● ACTIVE</span>}
          </button>
        ))}
      </div>

      <button
        onClick={clearFaults}
        disabled={!anyFault}
        className="flex items-center gap-2 mt-3 w-full justify-center px-3 py-2 rounded-md text-xs font-medium border border-green-600/30 text-green-400 hover:bg-green-600/10 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
      >
        <XCircle size={12} /> Clear All Faults
      </button>
    </div>
  );
}

