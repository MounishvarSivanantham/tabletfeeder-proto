/**
 * DispensingSequencer — Implements the 17-step dispensing protocol.
 *
 * This sequencer runs asynchronously and drives the motor and sensors
 * through each step, emitting events at each stage.
 */

import type { TabletSlot, DispenseStep } from '../types';

export type SequencerEventType =
  | 'STEP_UPDATE'
  | 'ROTATION_START'
  | 'ROTATION_COMPLETE'
  | 'DISPENSE_START'
  | 'TABLET_DETECTED'
  | 'INVENTORY_UPDATE'
  | 'RETURNING_HOME'
  | 'HOME_REACHED'
  | 'SUCCESS'
  | 'FAILURE'
  | 'SAFETY_FAIL';

export interface SequencerEvent {
  type: SequencerEventType;
  step?: number;
  message: string;
  slotId?: number;
  medicineId?: string;
}

export type SequencerListener = (event: SequencerEvent) => void;

export interface DispenseRequest {
  targetSlot: number;
  medicineId: string;
  currentSlot: number;
  scheduleId?: string;
}

const DISPENSE_STEPS: DispenseStep[] = [
  { step: 1, description: 'Receive dispense command', status: 'PENDING' },
  { step: 2, description: 'Validate system state', status: 'PENDING' },
  { step: 3, description: 'Identify target medicine', status: 'PENDING' },
  { step: 4, description: 'Identify target slot', status: 'PENDING' },
  { step: 5, description: 'Calculate rotary position', status: 'PENDING' },
  { step: 6, description: 'Rotate disc to target', status: 'PENDING' },
  { step: 7, description: 'Detect target position', status: 'PENDING' },
  { step: 8, description: 'Stop motor', status: 'PENDING' },
  { step: 9, description: 'Activate dispensing mechanism', status: 'PENDING' },
  { step: 10, description: 'Release tablet', status: 'PENDING' },
  { step: 11, description: 'Tablet passes outlet', status: 'PENDING' },
  { step: 12, description: 'Tablet detection sensor activates', status: 'PENDING' },
  { step: 13, description: 'Confirm successful dispensing', status: 'PENDING' },
  { step: 14, description: 'Update inventory', status: 'PENDING' },
  { step: 15, description: 'Record event', status: 'PENDING' },
  { step: 16, description: 'Return to home position', status: 'PENDING' },
  { step: 17, description: 'System READY', status: 'PENDING' },
];

export function createDispenseSteps(): DispenseStep[] {
  return DISPENSE_STEPS.map((s) => ({ ...s }));
}

export class DispensingSequencer {
  private listeners: SequencerListener[] = [];
  private running = false;

  on(listener: SequencerListener): () => void {
    this.listeners.push(listener);
    return () => { this.listeners = this.listeners.filter((l) => l !== listener); };
  }

  emit(event: SequencerEvent): void {
    this.listeners.forEach((l) => l(event));
  }

  get isRunning(): boolean { return this.running; }

  /** Abort current sequence */
  abort(): void {
    this.running = false;
  }

  /**
   * Validates pre-conditions for dispensing.
   * Returns null if safe to proceed, or error message string.
   */
  static validateSafety(params: {
    systemState: string;
    isEmergencyStop: boolean;
    motorHasError: boolean;
    targetSlot: number;
    targetSlotData?: TabletSlot;
    isJammed: boolean;
    isSensorFaulted: boolean;
  }): string | null {
    if (params.isEmergencyStop) return 'Emergency stop is active';
    if (params.motorHasError) return 'Motor fault detected';
    if (params.targetSlot < 1 || params.targetSlot > 10) return 'Invalid target slot';
    if (!params.targetSlotData) return 'Slot data not found';
    if (params.targetSlotData.quantity <= 0) return 'Target slot is empty';
    if (params.isJammed) return 'Jam detected — clear before dispensing';
    if (params.isSensorFaulted) return 'Sensor fault — system not safe';
    return null;
  }
}
