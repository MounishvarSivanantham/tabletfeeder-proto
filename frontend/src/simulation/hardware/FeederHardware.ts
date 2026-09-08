/**
 * FeederHardware — Abstract interface for hardware control.
 *
 * This interface is the boundary between application logic and
 * physical (or simulated) hardware.
 *
 * The simulation uses SimulationHardware.
 * Future ESP32 integration would implement ESP32Hardware.
 */

import type { SensorState } from '../../types';

export interface FeederHardware {
  /** Move disc to bring the specified slot to the dispense position */
  moveToSlot(slot: number): Promise<void>;

  /** Activate dispensing mechanism — releases the tablet in the current slot */
  dispense(): Promise<void>;

  /** Return disc to home position (Slot 1 at dispense position) */
  home(): Promise<void>;

  /** Read current sensor states */
  readSensors(): Promise<SensorState>;

  /** Immediately stop all movement */
  emergencyStop(): Promise<void>;

  /** Reset hardware to initial state */
  reset(): Promise<void>;

  /** Get current disc angle in degrees */
  getCurrentAngle(): number;

  /** Get current slot number */
  getCurrentSlot(): number;
}
