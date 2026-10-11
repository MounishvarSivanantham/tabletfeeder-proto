/**
 * ESP32Hardware — Stub implementation for future real hardware integration.
 *
 * When the physical ESP32-based tablet feeder is built, replace the stub
 * methods with actual serial/WiFi communication.
 *
 * Communication protocol:
 * Send: { "command": "MOVE_TO_SLOT", "slot": 5 }
 * Receive: { "status": "OK", "currentSlot": 5, "sensor": { ... } }
 *
 * Supported commands:
 * - MOVE_TO_SLOT: { slot: number }
 * - DISPENSE
 * - HOME
 * - EMERGENCY_STOP
 * - READ_SENSORS
 * - RESET
 */

import type { FeederHardware } from './FeederHardware';
import type { SensorState } from '../../types';

export class ESP32Hardware implements FeederHardware {
  private _baseUrl: string;
  private currentSlot = 1;
  private currentAngle = 0;

  constructor(baseUrl = 'http://192.168.1.100') {
    this._baseUrl = baseUrl;
    console.warn('[ESP32Hardware] STUB — Connect to real hardware at:', this._baseUrl);
  }

  private async sendCommand(command: object): Promise<Record<string, unknown>> {
    // TODO: Replace with actual fetch/serial communication
    // Example:
    // const response = await fetch(`${this.baseUrl}/api/command`, {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(command),
    // });
    // return response.json();
    console.log('[ESP32Hardware] Command (STUB):', command);
    return { status: 'OK' };
  }

  async moveToSlot(slot: number): Promise<void> {
    await this.sendCommand({ command: 'MOVE_TO_SLOT', slot });
    this.currentSlot = slot;
    this.currentAngle = ((slot - 1) * 36) % 360;
  }

  async dispense(): Promise<void> {
    await this.sendCommand({ command: 'DISPENSE' });
  }

  async home(): Promise<void> {
    await this.sendCommand({ command: 'HOME' });
    this.currentSlot = 1;
    this.currentAngle = 0;
  }

  async readSensors(): Promise<SensorState> {
    // TODO: Parse real hardware response
    return {
      home: 'INACTIVE',
      tabletDetected: 'NOT_DETECTED',
      slotOccupied: 'UNKNOWN',
      jammed: 'CLEAR',
    };
  }

  async emergencyStop(): Promise<void> {
    await this.sendCommand({ command: 'EMERGENCY_STOP' });
  }

  async reset(): Promise<void> {
    await this.sendCommand({ command: 'RESET' });
    this.currentSlot = 1;
    this.currentAngle = 0;
  }

  getCurrentAngle(): number { return this.currentAngle; }
  getCurrentSlot(): number { return this.currentSlot; }
}
