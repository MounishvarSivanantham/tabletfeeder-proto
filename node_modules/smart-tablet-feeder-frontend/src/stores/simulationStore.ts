import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import type {
  SystemState,
  OperatingMode,
  TabletSlot,
  Medicine,
  DoseSchedule,
  SensorState,
  MotorState,
  SystemEvent,
  FaultState,
  DispenseStep,
  SimulationSettings,
} from '../types';

const INITIAL_SLOTS: TabletSlot[] = [
  { id: 1, medicineId: 'med-a', medicineName: 'Medicine Alpha', quantity: 8, capacity: 10, occupied: true, lowStock: false },
  { id: 2, medicineId: 'med-b', medicineName: 'Medicine Beta', quantity: 6, capacity: 10, occupied: true, lowStock: false },
  { id: 3, medicineId: 'med-c', medicineName: 'Medicine Gamma', quantity: 10, capacity: 10, occupied: true, lowStock: false },
  { id: 4, medicineId: 'med-a', medicineName: 'Medicine Alpha', quantity: 7, capacity: 10, occupied: true, lowStock: false },
  { id: 5, medicineId: undefined, medicineName: undefined, quantity: 0, capacity: 10, occupied: false, lowStock: false },
  { id: 6, medicineId: 'med-b', medicineName: 'Medicine Beta', quantity: 5, capacity: 10, occupied: true, lowStock: false },
  { id: 7, medicineId: 'med-c', medicineName: 'Medicine Gamma', quantity: 9, capacity: 10, occupied: true, lowStock: false },
  { id: 8, medicineId: 'med-a', medicineName: 'Medicine Alpha', quantity: 4, capacity: 10, occupied: true, lowStock: false },
  { id: 9, medicineId: 'med-b', medicineName: 'Medicine Beta', quantity: 10, capacity: 10, occupied: true, lowStock: false },
  { id: 10, medicineId: 'med-c', medicineName: 'Medicine Gamma', quantity: 3, capacity: 10, occupied: true, lowStock: true },
];

const INITIAL_MEDICINES: Medicine[] = [
  { id: 'med-a', name: 'Medicine Alpha', dosage: 1, unit: 'tablet', tabletType: 'round', color: '#4ade80', lowStockThreshold: 3, active: true },
  { id: 'med-b', name: 'Medicine Beta', dosage: 1, unit: 'tablet', tabletType: 'oval', color: '#60a5fa', lowStockThreshold: 3, active: true },
  { id: 'med-c', name: 'Medicine Gamma', dosage: 1, unit: 'tablet', tabletType: 'round', color: '#f472b6', lowStockThreshold: 3, active: true },
];

const INITIAL_SCHEDULES: DoseSchedule[] = [
  { id: 'sch-1', medicineId: 'med-a', medicineName: 'Medicine Alpha', slotId: 1, time: '08:00', quantity: 1, frequency: 'DAILY', enabled: true },
  { id: 'sch-2', medicineId: 'med-b', medicineName: 'Medicine Beta', slotId: 2, time: '13:00', quantity: 1, frequency: 'DAILY', enabled: true },
  { id: 'sch-3', medicineId: 'med-a', medicineName: 'Medicine Alpha', slotId: 4, time: '20:00', quantity: 1, frequency: 'DAILY', enabled: true },
  { id: 'sch-4', medicineId: 'med-c', medicineName: 'Medicine Gamma', slotId: 3, time: '10:00', quantity: 1, frequency: 'DAILY', enabled: true },
];

const INITIAL_MOTOR: MotorState = {
  currentSlot: 1,
  targetSlot: 1,
  currentAngle: 0,
  targetAngle: 0,
  speed: 0,
  direction: 'STOPPED',
  state: 'IDLE',
  stepsPerRevolution: 200,
  microstepping: 16,
};

const INITIAL_SENSORS: SensorState = {
  home: 'ACTIVE',
  tabletDetected: 'NOT_DETECTED',
  slotOccupied: 'OCCUPIED',
  jammed: 'CLEAR',
};

const INITIAL_FAULTS: FaultState = {
  emptySlotFault: false,
  jamFault: false,
  sensorFault: false,
  motorFault: false,
  missedDetectionFault: false,
  multipleTabletFault: false,
};

const INITIAL_SETTINGS: SimulationSettings = {
  simulationSpeed: 1,
  useRealTime: false,
  motorRPM: 10,
  stepsPerRevolution: 200,
  microstepping: 16,
  acceleration: 0.5,
  sensorDelay: 200,
  slotCapacity: 10,
  targetTablets: 50,
  dispensingInterval: 2,
};

export interface DispensedTrayItem {
  id: string;
  medicineName: string;
  timestamp: string;
  type: 'TABLET' | 'CAPSULE';
}

export interface SimulationStore {
  // System
  systemState: SystemState;
  mode: OperatingMode;
  simTime: Date;
  isRunning: boolean;
  emergencyStopActive: boolean;

  // CAD Blueprint & 3D Simulation controls
  dispenserType: 'TABLET' | 'CAPSULE';
  explodedView: number; // 0 (assembled) to 1 (fully exploded)
  cutawayView: boolean; // section cross-view
  activeSequenceStep: number; // 1 to 6 sequence step
  show3dLabels: boolean;
  cameraPreset: 'ISOMETRIC' | 'TOP' | 'FRONT' | 'SIDE' | 'CROSS_SECTION' | 'POCKET_DETAIL';
  showTelemetryLedger: boolean;
  setShowTelemetryLedger: (show: boolean) => void;
  toggleTelemetryLedger: () => void;

  // Demo Run State
  isDemoRunning: boolean;
  demoProgress: number; // 0 to 100
  demoStatus: string;

  // Collection Tray Persisted Items
  dispensedItemsInTray: DispensedTrayItem[];

  // Hardware
  motor: MotorState;
  sensors: SensorState;
  faults: FaultState;

  // Data
  slots: TabletSlot[];
  medicines: Medicine[];
  schedules: DoseSchedule[];
  events: SystemEvent[];

  // Dispensing sequence
  dispenseSteps: DispenseStep[];
  activeDispenseSlot: number | null;
  isDispensing: boolean;

  // Stats
  totalDispensed: number;
  totalFailed: number;
  totalScheduled: number;

  // Settings
  settings: SimulationSettings;

  // Actions — System
  setSystemState: (state: SystemState) => void;
  setMode: (mode: OperatingMode) => void;
  setSimTime: (time: Date) => void;
  setIsRunning: (running: boolean) => void;
  triggerEmergencyStop: () => void;
  resetEmergencyStop: () => void;

  // Actions — Motor
  updateMotor: (motor: Partial<MotorState>) => void;

  // Actions — Sensors
  updateSensors: (sensors: Partial<SensorState>) => void;

  // Actions — Faults
  setFault: (fault: keyof FaultState, value: boolean) => void;
  clearAllFaults: () => void;

  // Actions — Slots / Inventory
  decrementSlot: (slotId: number) => void;
  refillSlot: (slotId: number, medicineId: string | undefined, quantity: number) => void;
  setSlots: (slots: TabletSlot[]) => void;

  // Actions — Medicines
  addMedicine: (medicine: Medicine) => void;
  updateMedicine: (id: string, updates: Partial<Medicine>) => void;
  removeMedicine: (id: string) => void;
  setMedicines: (medicines: Medicine[]) => void;

  // Actions — Schedules
  addSchedule: (schedule: DoseSchedule) => void;
  updateSchedule: (id: string, updates: Partial<DoseSchedule>) => void;
  removeSchedule: (id: string) => void;
  setSchedules: (schedules: DoseSchedule[]) => void;

  // Actions — Events
  addEvent: (event: Omit<SystemEvent, 'id' | 'timestamp'>) => void;
  clearEvents: () => void;

  // Actions — Dispensing
  setDispenseSteps: (steps: DispenseStep[]) => void;
  updateDispenseStep: (step: number, status: DispenseStep['status']) => void;
  setActiveDispenseSlot: (slot: number | null) => void;
  setIsDispensing: (dispensing: boolean) => void;
  recordDispenseResult: (successful: boolean) => void;

  // Actions — CAD Blueprint & 3D Controls
  setDispenserType: (type: 'TABLET' | 'CAPSULE') => void;
  setExplodedView: (val: number) => void;
  setCutawayView: (val: boolean) => void;
  setActiveSequenceStep: (step: number) => void;
  setShow3dLabels: (show: boolean) => void;
  setCameraPreset: (preset: 'ISOMETRIC' | 'TOP' | 'FRONT' | 'SIDE' | 'CROSS_SECTION' | 'POCKET_DETAIL') => void;

  // Actions — Collection Tray & Demo
  addTrayItem: (item: Omit<DispensedTrayItem, 'id' | 'timestamp'>) => void;
  clearCollectionTray: () => void;
  setDemoState: (isDemoRunning: boolean, progress?: number, status?: string) => void;

  // Actions — Settings
  updateSettings: (settings: Partial<SimulationSettings>) => void;

  // Reset
  resetSimulation: () => void;
}

export const useSimulationStore = create<SimulationStore>((set, get) => ({
  // Initial state
  systemState: 'READY',
  mode: 'MANUAL',
  simTime: new Date(),
  isRunning: false,
  emergencyStopActive: false,

  dispenserType: 'TABLET',
  explodedView: 0,
  cutawayView: false,
  activeSequenceStep: 1,
  show3dLabels: true,
  cameraPreset: 'ISOMETRIC',
  showTelemetryLedger: false,
  setShowTelemetryLedger: (show) => set({ showTelemetryLedger: show }),
  toggleTelemetryLedger: () => set((s) => ({ showTelemetryLedger: !s.showTelemetryLedger })),

  isDemoRunning: false,
  demoProgress: 0,
  demoStatus: 'IDLE',

  dispensedItemsInTray: [],

  motor: INITIAL_MOTOR,
  sensors: INITIAL_SENSORS,
  faults: INITIAL_FAULTS,

  slots: INITIAL_SLOTS,
  medicines: INITIAL_MEDICINES,
  schedules: INITIAL_SCHEDULES,
  events: [
    {
      id: uuidv4(),
      timestamp: new Date().toISOString(),
      type: 'SYSTEM_STARTUP',
      description: 'Smart Tablet Feeder simulation initialized',
      severity: 'INFO',
      status: 'OK',
    },
  ],

  dispenseSteps: [],
  activeDispenseSlot: null,
  isDispensing: false,

  totalDispensed: 0,
  totalFailed: 0,
  totalScheduled: 4,

  settings: INITIAL_SETTINGS,

  // System actions
  setSystemState: (systemState) => set({ systemState }),
  setMode: (mode) => set({ mode }),
  setSimTime: (simTime) => set({ simTime }),
  setIsRunning: (isRunning) => set({ isRunning }),

  triggerEmergencyStop: () => {
    set({ emergencyStopActive: true, systemState: 'EMERGENCY_STOP', isRunning: false });
    get().addEvent({
      type: 'EMERGENCY_STOP',
      description: 'Emergency stop activated — all operations halted',
      severity: 'CRITICAL',
      status: 'OK',
    });
  },

  resetEmergencyStop: () => {
    set({ emergencyStopActive: false, systemState: 'READY' });
    get().addEvent({
      type: 'RESET',
      description: 'System reset — returning to READY state',
      severity: 'INFO',
      status: 'OK',
    });
  },

  // Motor
  updateMotor: (motor) => set((s) => ({ motor: { ...s.motor, ...motor } })),

  // Sensors
  updateSensors: (sensors) => set((s) => ({ sensors: { ...s.sensors, ...sensors } })),

  // Faults
  setFault: (fault, value) =>
    set((s) => ({ faults: { ...s.faults, [fault]: value } })),
  clearAllFaults: () => set({ faults: INITIAL_FAULTS }),

  // Slots
  decrementSlot: (slotId) =>
    set((s) => ({
      slots: s.slots.map((slot) =>
        slot.id === slotId
          ? {
              ...slot,
              quantity: Math.max(0, slot.quantity - 1),
              occupied: slot.quantity - 1 > 0,
              lowStock: slot.quantity - 1 <= (s.settings.slotCapacity * 0.3) && slot.quantity - 1 > 0,
            }
          : slot
      ),
    })),

  refillSlot: (slotId, medicineId, quantity) => {
    const medicine = get().medicines.find((m) => m.id === medicineId);
    set((s) => ({
      slots: s.slots.map((slot) =>
        slot.id === slotId
          ? {
              ...slot,
              medicineId,
              medicineName: medicine?.name,
              quantity: Math.min(slot.capacity, slot.quantity + quantity),
              occupied: true,
              lowStock: false,
            }
          : slot
      ),
    }));
    get().addEvent({
      type: 'REFILL',
      description: `Slot ${slotId} refilled with ${quantity} tablets of ${medicine?.name ?? 'Unknown'}`,
      severity: 'INFO',
      status: 'OK',
      slotId,
      medicineId,
    });
  },

  setSlots: (slots) => set({ slots }),

  // Medicines
  addMedicine: (medicine) => set((s) => ({ medicines: [...s.medicines, medicine] })),
  updateMedicine: (id, updates) =>
    set((s) => ({ medicines: s.medicines.map((m) => (m.id === id ? { ...m, ...updates } : m)) })),
  removeMedicine: (id) => set((s) => ({ medicines: s.medicines.filter((m) => m.id !== id) })),
  setMedicines: (medicines) => set({ medicines }),

  // Schedules
  addSchedule: (schedule) => set((s) => ({ schedules: [...s.schedules, schedule] })),
  updateSchedule: (id, updates) =>
    set((s) => ({ schedules: s.schedules.map((sc) => (sc.id === id ? { ...sc, ...updates } : sc)) })),
  removeSchedule: (id) => set((s) => ({ schedules: s.schedules.filter((sc) => sc.id !== id) })),
  setSchedules: (schedules) => set({ schedules }),

  // Events
  addEvent: (event) =>
    set((s) => ({
      events: [
        Object.assign(
          { id: uuidv4(), timestamp: s.simTime.toISOString(), status: 'OK' as const },
          event
        ),
        ...s.events,
      ].slice(0, 1000), // cap at 1000 events
    })),
  clearEvents: () => set({ events: [] }),

  // Dispensing
  setDispenseSteps: (dispenseSteps) => set({ dispenseSteps }),
  updateDispenseStep: (step, status) =>
    set((s) => ({
      dispenseSteps: s.dispenseSteps.map((ds) =>
        ds.step === step ? { ...ds, status } : ds
      ),
    })),
  setActiveDispenseSlot: (slot) => set({ activeDispenseSlot: slot }),
  setIsDispensing: (isDispensing) => set({ isDispensing }),

  recordDispenseResult: (successful) =>
    set((s) => ({
      totalDispensed: successful ? s.totalDispensed + 1 : s.totalDispensed,
      totalFailed: successful ? s.totalFailed : s.totalFailed + 1,
    })),

  // CAD Blueprint & 3D Actions
  setDispenserType: (dispenserType) => set({ dispenserType }),
  setExplodedView: (explodedView) => set({ explodedView }),
  setCutawayView: (cutawayView) => set({ cutawayView }),
  setActiveSequenceStep: (activeSequenceStep) => set({ activeSequenceStep }),
  setShow3dLabels: (show3dLabels) => set({ show3dLabels }),
  setCameraPreset: (cameraPreset) => set({ cameraPreset }),

  // Collection Tray & Demo Actions
  addTrayItem: (item) =>
    set((s) => ({
      dispensedItemsInTray: [
        {
          id: uuidv4(),
          timestamp: s.simTime.toLocaleTimeString(),
          ...item,
        },
        ...s.dispensedItemsInTray,
      ],
    })),
  clearCollectionTray: () => set({ dispensedItemsInTray: [] }),
  setDemoState: (isDemoRunning, progress = 0, status = 'IDLE') =>
    set({ isDemoRunning, demoProgress: progress, demoStatus: status }),

  // Settings
  updateSettings: (settings) =>
    set((s) => ({ settings: { ...s.settings, ...settings } })),

  // Full reset
  resetSimulation: () => {
    set({
      systemState: 'READY',
      emergencyStopActive: false,
      motor: INITIAL_MOTOR,
      sensors: INITIAL_SENSORS,
      faults: INITIAL_FAULTS,
      slots: INITIAL_SLOTS,
      dispenseSteps: [],
      activeDispenseSlot: null,
      isDispensing: false,
    });
    get().addEvent({
      type: 'RESET',
      description: 'Simulation fully reset to initial state',
      severity: 'INFO',
      status: 'OK',
    });
  },
}));
