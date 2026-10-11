/**
 * MotorSimulator — Simulates a stepper motor driving the rotary disc.
 *
 * Maintains motor state, direction, speed, and smooth angle interpolation.
 * Does NOT use real time — it advances by calling tick() each frame.
 */

import { interpolateAngle } from './RotaryDisc';
import type { MotorDirection, MotorStateEnum } from '../types';

export interface MotorConfig {
  stepsPerRevolution: number; // e.g. 200
  microstepping: number; // e.g. 16
  rpm: number; // revolutions per minute
  acceleration: number; // degrees per frame acceleration
}

export interface MotorSnapshot {
  state: MotorStateEnum;
  direction: MotorDirection;
  currentAngle: number;
  targetAngle: number;
  speed: number; // current degrees per frame
  rpm: number;
}

const DEFAULT_CONFIG: MotorConfig = {
  stepsPerRevolution: 200,
  microstepping: 16,
  rpm: 10,
  acceleration: 0.5,
};

export class MotorSimulator {
  private config: MotorConfig;
  private state: MotorStateEnum = 'IDLE';
  private direction: MotorDirection = 'STOPPED';
  private currentAngle = 0; // degrees
  private targetAngle = 0; // degrees
  private currentSpeed = 0; // degrees per frame
  private onReachedCallback?: () => void;
  private _hasError = false;

  constructor(config: Partial<MotorConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  /** Maximum degrees per frame at target RPM (assuming 60fps) */
  private get maxSpeed(): number {
    // RPM × 360° / 60s / 60fps
    return (this.config.rpm * 360) / (60 * 60);
  }

  /** Rotate to a specific angle (absolute, 0-360) */
  rotateTo(targetAngle: number, direction: 'CW' | 'CCW', onReached?: () => void): void {
    if (this._hasError) return;
    this.targetAngle = ((targetAngle % 360) + 360) % 360;
    this.direction = direction;
    this.state = 'MOVING';
    this.onReachedCallback = onReached;
  }

  /** Run home sequence */
  home(onReached?: () => void): void {
    if (this._hasError) return;
    this.state = 'HOMING';
    this.direction = 'CW';
    this.targetAngle = 0;
    this.onReachedCallback = onReached;
  }

  /** Immediately stop the motor */
  stop(): void {
    this.state = 'STOPPED';
    this.direction = 'STOPPED';
    this.currentSpeed = 0;
  }

  /** Emergency stop — immediate halt */
  emergencyStop(): void {
    this.stop();
    this.state = 'ERROR';
  }

  /** Set motor error state */
  setError(hasError: boolean): void {
    this._hasError = hasError;
    if (hasError) {
      this.stop();
      this.state = 'ERROR';
    } else {
      this.state = 'IDLE';
    }
  }

  /** Update motor configuration */
  updateConfig(config: Partial<MotorConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /** Advance motor by one frame */
  tick(): void {
    if (this.state !== 'MOVING' && this.state !== 'HOMING') {
      if (this.state === 'IDLE' || this.state === 'AT_TARGET') {
        this.currentSpeed = 0;
      }
      return;
    }

    // Accelerate toward max speed
    if (this.currentSpeed < this.maxSpeed) {
      this.currentSpeed = Math.min(
        this.currentSpeed + this.config.acceleration,
        this.maxSpeed
      );
    }

    const { angle, reached } = interpolateAngle(
      this.currentAngle,
      this.targetAngle,
      this.currentSpeed
    );

    this.currentAngle = angle;

    if (reached) {
      this.currentAngle = this.targetAngle;
      this.state = 'AT_TARGET';
      this.direction = 'STOPPED';
      this.currentSpeed = 0;
      const cb = this.onReachedCallback;
      this.onReachedCallback = undefined;
      cb?.();
    }
  }

  /** Reset motor to idle at home position */
  reset(): void {
    this._hasError = false;
    this.state = 'IDLE';
    this.direction = 'STOPPED';
    this.currentAngle = 0;
    this.targetAngle = 0;
    this.currentSpeed = 0;
    this.onReachedCallback = undefined;
  }

  get snapshot(): MotorSnapshot {
    return {
      state: this.state,
      direction: this.direction,
      currentAngle: this.currentAngle,
      targetAngle: this.targetAngle,
      speed: this.currentSpeed,
      rpm: this.config.rpm,
    };
  }

  get angle(): number { return this.currentAngle; }
  get isMoving(): boolean { return this.state === 'MOVING' || this.state === 'HOMING'; }
  get hasError(): boolean { return this._hasError; }
  get motorState(): MotorStateEnum { return this.state; }
}
