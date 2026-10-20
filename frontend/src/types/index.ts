// Frontend type definitions matching shared system specifications

export type SystemState =
  | 'INITIALIZING'
  | 'READY'
  | 'WAITING'
  | 'ROTATING'
  | 'POSITIONING'
  | 'DISPENSING'
  | 'VERIFYING'
  | 'RETURNING_HOME'
  | 'LOW_STOCK'
  | 'ERROR'
  | 'JAM'
  | 'EMERGENCY_STOP'
  | 'MAINTENANCE';

export type MotorDirection = 'CW' | 'CCW' | 'STOPPED';

export type MotorStateEnum =
  | 'IDLE'
  | 'MOVING'
  | 'AT_TARGET'
  | 'HOMING'
  | 'ERROR'
  | 'STOPPED';

export type SensorStatus = 'ACTIVE' | 'INACTIVE' | 'FAULT';
export type TabletSensorStatus = 'DETECTED' | 'NOT_DETECTED' | 'FAULT';
export type SlotSensorStatus = 'OCCUPIED' | 'EMPTY' | 'UNKNOWN';
export type JamSensorStatus = 'CLEAR' | 'JAMMED' | 'FAULT';

export type EventSeverity = 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL';

export type EventType =
  | 'SYSTEM_STARTUP'
  | 'SYSTEM_SHUTDOWN'
  | 'DOSE_SCHEDULED'
  | 'DOSE_DISPENSED'
  | 'DOSE_FAILED'
  | 'MOTOR_MOVEMENT'
  | 'SENSOR_ACTIVATION'
  | 'REFILL'
  | 'LOW_INVENTORY'
  | 'JAM'
  | 'EMERGENCY_STOP'
  | 'RESET'
  | 'FAULT_RECOVERY'
  | 'STATE_CHANGE'
  | 'DISPENSE_STARTED'
  | 'DISPENSE_COMPLETE'
  | 'HOME_REACHED'
  | 'SLOT_REACHED';

export type OperatingMode = 'AUTO' | 'MANUAL';

export type DoseFrequency = 'ONCE' | 'DAILY' | 'MULTIPLE_DAILY';
export type DosePeriod = 'MORNING' | 'AFTERNOON' | 'NIGHT';
export type MealTiming = 'BEFORE_FOOD' | 'AFTER_FOOD' | 'WITH_FOOD';

export interface DeviceInfo {
  deviceUid: string;
  model: string;
  isPaired?: boolean;
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
}

export interface TabletSlot {
  id: number; // 1-10
  medicineId?: string;
  medicineName?: string;
  quantity: number;
  capacity: number;
  occupied: boolean;
  lowStock: boolean;
}

export interface Medicine {
  id: string;
  name: string;
  dosage: number;
  unit: string;
  tabletType: string;
  color: string;
  lowStockThreshold: number;
  active: boolean;
}

export interface DoseSchedule {
  id: string;
  medicineId: string;
  medicineName?: string;
  slotId: number;
  time: string; // HH:MM
  period?: DosePeriod;
  mealTiming?: MealTiming;
  quantity: number;
  monthlyRequirement?: number;
  frequency: DoseFrequency;
  enabled: boolean;
  lastDispensed?: string;
}

export interface SensorState {
  home: SensorStatus;
  tabletDetected: TabletSensorStatus;
  slotOccupied: SlotSensorStatus;
  jammed: JamSensorStatus;
}

export interface MotorState {
  currentSlot: number;
  targetSlot: number;
  currentAngle: number;
  targetAngle: number;
  speed: number; // RPM
  direction: MotorDirection;
  state: MotorStateEnum;
  stepsPerRevolution: number;
  microstepping: number;
}

export interface SystemEvent {
  id: string;
  timestamp: string;
  type: EventType;
  description: string;
  severity: EventSeverity;
  status: 'OK' | 'FAILED' | 'PENDING';
  slotId?: number;
  medicineId?: string;
}

export interface DispensingEvent {
  id: string;
  timestamp: string;
  scheduleId?: string;
  medicineId: string;
  medicineName: string;
  slotId: number;
  quantity: number;
  successful: boolean;
  failureReason?: string;
}

export interface InventoryEntry {
  slotId: number;
  medicineId?: string;
  medicineName?: string;
  quantity: number;
  capacity: number;
}

export interface SimulationSettings {
  simulationSpeed: number; // 1 | 10 | 60 | 600
  useRealTime: boolean;
  motorRPM: number;
  stepsPerRevolution: number;
  microstepping: number;
  acceleration: number;
  sensorDelay: number; // ms
  slotCapacity: number;
  targetTablets: number;
  dispensingInterval: number;
}

export interface FaultState {
  emptySlotFault: boolean;
  jamFault: boolean;
  sensorFault: boolean;
  motorFault: boolean;
  missedDetectionFault: boolean;
  multipleTabletFault: boolean;
}

export interface DispenseStep {
  step: number;
  description: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'DONE' | 'FAILED';
}

export interface SystemStatus {
  state: SystemState;
  mode: OperatingMode;
  motor: MotorState;
  sensors: SensorState;
  faults: FaultState;
  currentSimTime: string;
  nextScheduledDose?: DoseSchedule;
  totalDispensed: number;
  totalFailed: number;
  totalScheduled: number;
  lastEvent?: SystemEvent;
}

export interface HardwareCommand {
  command:
    | 'MOVE_TO_SLOT'
    | 'DISPENSE'
    | 'HOME'
    | 'EMERGENCY_STOP'
    | 'READ_SENSORS'
    | 'RESET';
  slot?: number;
  speed?: number;
}

export interface HardwareResponse {
  status: 'OK' | 'ERROR' | 'BUSY';
  currentSlot?: number;
  sensors?: SensorState;
  error?: string;
}

// Frontend-specific types
export interface NavItem {
  id: string;
  label: string;
  icon: string;
  path: string;
}

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
  duration?: number;
}

export interface ViewPreset {
  name: string;
  position: [number, number, number];
  target: [number, number, number];
}

export type SimulationSpeed = 1 | 10 | 60 | 600;
