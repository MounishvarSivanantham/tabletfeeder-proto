/**
 * SensorSimulator — Virtual sensors for the tablet feeder.
 *
 * Simulates:
 * - Home position sensor (optical or magnetic)
 * - Tablet detection sensor (at outlet)
 * - Slot occupancy sensor
 * - Jam detection sensor
 */

import type {
  SensorState,
  SensorStatus,
  TabletSensorStatus,
  SlotSensorStatus,
  JamSensorStatus,
} from '../types';
import { isAtDispensePosition } from './RotaryDisc';

export interface SensorConfig {
  detectionDelayMs: number; // simulated sensor response latency
  detectionProbability: number; // 0-1, probability of successful detection
}

const DEFAULT_SENSOR_CONFIG: SensorConfig = {
  detectionDelayMs: 200,
  detectionProbability: 1.0,
};

export class SensorSimulator {
  private config: SensorConfig;

  // Fault injection flags
  private _homeFault = false;
  private _tabletSensorFault = false;
  private _jamFault = false;
  private _slotSensorFault = false;

  // Current state
  private _jammed = false;
  private _tabletDetected = false;

  constructor(config: Partial<SensorConfig> = {}) {
    this.config = { ...DEFAULT_SENSOR_CONFIG, ...config };
  }

  /** Read home sensor based on current disc angle */
  readHomeSensor(currentAngle: number): SensorStatus {
    if (this._homeFault) return 'FAULT';
    return isAtDispensePosition(currentAngle) ? 'ACTIVE' : 'INACTIVE';
  }

  /** Simulate tablet detection at outlet */
  readTabletSensor(): TabletSensorStatus {
    if (this._tabletSensorFault) return 'FAULT';
    if (this._tabletDetected) {
      // Apply detection probability
      const detected = Math.random() <= this.config.detectionProbability;
      return detected ? 'DETECTED' : 'NOT_DETECTED';
    }
    return 'NOT_DETECTED';
  }

  /** Read slot occupancy */
  readSlotSensor(slotQuantity: number): SlotSensorStatus {
    if (this._slotSensorFault) return 'UNKNOWN';
    return slotQuantity > 0 ? 'OCCUPIED' : 'EMPTY';
  }

  /** Read jam sensor */
  readJamSensor(): JamSensorStatus {
    if (this._jamFault) return 'FAULT';
    return this._jammed ? 'JAMMED' : 'CLEAR';
  }

  /** Get full sensor state snapshot */
  readAll(currentAngle: number, slotQuantity: number): SensorState {
    return {
      home: this.readHomeSensor(currentAngle),
      tabletDetected: this.readTabletSensor(),
      slotOccupied: this.readSlotSensor(slotQuantity),
      jammed: this.readJamSensor(),
    };
  }

  /** Trigger tablet detection (call when tablet is dispensed) */
  triggerTabletDetection(): void {
    this._tabletDetected = true;
  }

  /** Clear tablet detection */
  clearTabletDetection(): void {
    this._tabletDetected = false;
  }

  // --- Fault injection ---

  injectHomeFault(active: boolean): void { this._homeFault = active; }
  injectTabletSensorFault(active: boolean): void { this._tabletSensorFault = active; }
  injectJamFault(active: boolean): void {
    this._jamFault = false;
    this._jammed = active;
  }
  injectSlotSensorFault(active: boolean): void { this._slotSensorFault = active; }

  clearAllFaults(): void {
    this._homeFault = false;
    this._tabletSensorFault = false;
    this._jamFault = false;
    this._slotSensorFault = false;
    this._jammed = false;
    this._tabletDetected = false;
  }

  updateConfig(config: Partial<SensorConfig>): void {
    this.config = { ...this.config, ...config };
  }

  get isFaulted(): boolean {
    return this._homeFault || this._tabletSensorFault || this._jamFault || this._slotSensorFault;
  }

  get isJammed(): boolean { return this._jammed; }

  get faultState() {
    return {
      emptySlotFault: false, // managed at engine level
      jamFault: this._jammed,
      sensorFault: this._homeFault || this._tabletSensorFault || this._slotSensorFault,
      motorFault: false, // managed at engine level
      missedDetectionFault: this._tabletSensorFault,
    };
  }
}
