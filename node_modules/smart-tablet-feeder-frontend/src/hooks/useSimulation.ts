import { useSimulationStore } from '../stores/simulationStore';
import { simulationEngine } from '../simulation/SimulationEngine';
import type { SimulationSpeed } from '../types';

/**
 * useSimulation — Primary hook to interact with the simulation engine.
 * Components use this hook instead of directly calling the engine.
 */
export function useSimulation() {
  const store = useSimulationStore();

  return {
    // State
    systemState: store.systemState,
    mode: store.mode,
    motor: store.motor,
    sensors: store.sensors,
    faults: store.faults,
    slots: store.slots,
    medicines: store.medicines,
    schedules: store.schedules,
    events: store.events,
    dispenseSteps: store.dispenseSteps,
    activeDispenseSlot: store.activeDispenseSlot,
    isDispensing: store.isDispensing,
    isRunning: store.isRunning,
    emergencyStopActive: store.emergencyStopActive,
    simTime: store.simTime,
    settings: store.settings,
    totalDispensed: store.totalDispensed,
    totalFailed: store.totalFailed,
    totalScheduled: store.totalScheduled,

    // Engine actions
    startEngine: () => simulationEngine.start(),
    stopEngine: () => simulationEngine.stop(),
    emergencyStop: () => simulationEngine.emergencyStop(),
    resetSystem: () => simulationEngine.resetSystem(),
    homeDisc: () => simulationEngine.homeDisc(),
    rotateLeft: () => simulationEngine.rotateLeft(),
    rotateRight: () => simulationEngine.rotateRight(),
    goToSlot: (slot: number) => simulationEngine.goToSlot(slot),
    dispense: (slot: number, medicineId: string, scheduleId?: string) =>
      simulationEngine.executeDispense(slot, medicineId, scheduleId),

    // Fault injection
    injectFault: (fault: 'jam' | 'sensor' | 'motor' | 'missedDetection' | 'multipleTablets') =>
      simulationEngine.injectFault(fault),
    clearFaults: () => simulationEngine.clearFaults(),

    // Store actions
    setMode: store.setMode,
    refillSlot: store.refillSlot,
    addMedicine: store.addMedicine,
    updateMedicine: store.updateMedicine,
    removeMedicine: store.removeMedicine,
    addSchedule: store.addSchedule,
    updateSchedule: store.updateSchedule,
    removeSchedule: store.removeSchedule,
    clearEvents: store.clearEvents,
    updateSettings: store.updateSettings,
    resetSimulation: store.resetSimulation,
    setSimTime: store.setSimTime,

    // Speed control
    setSimulationSpeed: (speed: SimulationSpeed) =>
      store.updateSettings({ simulationSpeed: speed }),
  };
}
