/**
 * SimulationHardware — Concrete implementation of FeederHardware for simulation.
 *
 * This drives the MotorSimulator and SensorSimulator instances
 * managed by the SimulationEngine.
 */

import type { FeederHardware } from './FeederHardware';
import type { SensorState } from '../../types';
import { MotorSimulator } from '../MotorSimulator';
import { SensorSimulator } from '../SensorSimulator';
import { getSlotAngle, getRotationDirection, getSlotAtAngle } from '../RotaryDisc';

export class SimulationHardware implements FeederHardware {
  constructor(
    private motor: MotorSimulator,
    private sensors: SensorSimulator,
    private getSlotQuantity: (slot: number) => number
  ) {}

  async moveToSlot(slot: number): Promise<void> {
    return new Promise((resolve) => {
      const targetAngle = getSlotAngle(slot);
      const currentSlot = this.getCurrentSlot();
      const direction = getRotationDirection(currentSlot, slot);

      if (direction === 'STOPPED') {
        resolve();
        return;
      }

      this.motor.rotateTo(targetAngle, direction, resolve);
    });
  }

  async dispense(): Promise<void> {
    // Simulate dispensing delay
    await new Promise((resolve) => setTimeout(resolve, 500));
    this.sensors.triggerTabletDetection();
    await new Promise((resolve) => setTimeout(resolve, 300));
    this.sensors.clearTabletDetection();
  }

  async home(): Promise<void> {
    return new Promise((resolve) => {
      this.motor.home(resolve);
    });
  }

  async readSensors(): Promise<SensorState> {
    const currentSlot = this.getCurrentSlot();
    const slotQty = this.getSlotQuantity(currentSlot);
    return this.sensors.readAll(this.motor.angle, slotQty);
  }

  async emergencyStop(): Promise<void> {
    this.motor.emergencyStop();
  }

  async reset(): Promise<void> {
    this.motor.reset();
    this.sensors.clearAllFaults();
  }

  getCurrentAngle(): number {
    return this.motor.angle;
  }

  getCurrentSlot(): number {
    return getSlotAtAngle(this.motor.angle);
  }
}
