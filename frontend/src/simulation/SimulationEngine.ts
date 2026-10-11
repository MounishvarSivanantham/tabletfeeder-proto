/**
 * SimulationEngine — Master orchestrator for the tablet feeder simulation.
 *
 * Responsibilities:
 * - Animation tick loop (requestAnimationFrame)
 * - Simulated RTC with configurable speed multiplier
 * - Automatic schedule detection and triggering
 * - Dispensing sequence execution
 * - State machine management
 * - Keeping Zustand store synchronized
 */

import { MotorSimulator } from './MotorSimulator';
import { SensorSimulator } from './SensorSimulator';
import { SimulationHardware } from './hardware/SimulationHardware';
import { createDispenseSteps, DispensingSequencer } from './DispensingSequencer';
import {
  getSlotAngle,
  getSlotAtAngle,
  getRotationDirection,
} from './RotaryDisc';
import { useSimulationStore } from '../stores/simulationStore';
import type { DoseSchedule } from '../types';

class SimulationEngine {
  private motor: MotorSimulator;
  private sensors: SensorSimulator;
  private animFrameId: number | null = null;
  private lastRealTime: number = Date.now();
  private simTime: Date = new Date();
  private dispenserRunning = false;
  private dispensedSchedulesThisMinute: Set<string> = new Set();
  private lastMinute = -1;

  constructor() {
    this.motor = new MotorSimulator();
    this.sensors = new SensorSimulator();
    // Initialize hardware adapter (reserved for physical device integration)
    new SimulationHardware(
      this.motor,
      this.sensors,
      (slot) => useSimulationStore.getState().slots.find((s) => s.id === slot)?.quantity ?? 0
    );
  }

  start(): void {
    if (this.animFrameId !== null) return;
    this.lastRealTime = Date.now();
    this.tick();
    const store = useSimulationStore.getState();
    store.setIsRunning(true);
    store.addEvent({
      type: 'SYSTEM_STARTUP',
      description: 'Simulation engine started',
      severity: 'INFO',
      status: 'OK',
    });
  }

  stop(): void {
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
    useSimulationStore.getState().setIsRunning(false);
  }

  private tick = (): void => {
    const now = Date.now();
    const realDeltaMs = now - this.lastRealTime;
    this.lastRealTime = now;

    const store = useSimulationStore.getState();
    const { settings, emergencyStopActive, mode, schedules } = store;

    // Advance simulated time
    const simDeltaMs = realDeltaMs * settings.simulationSpeed;
    this.simTime = new Date(this.simTime.getTime() + simDeltaMs);
    store.setSimTime(new Date(this.simTime));

    // Advance motor
    if (!emergencyStopActive) {
      this.motor.tick();
    }

    // Sync motor state to store
    const snap = this.motor.snapshot;
    const currentSlot = getSlotAtAngle(snap.currentAngle);
    store.updateMotor({
      currentAngle: snap.currentAngle,
      targetAngle: snap.targetAngle,
      speed: snap.speed,
      direction: snap.direction,
      state: snap.state,
      currentSlot,
    });

    // Sync sensors to store
    const slotQty = store.slots.find((s) => s.id === currentSlot)?.quantity ?? 0;
    const sensorState = this.sensors.readAll(snap.currentAngle, slotQty);
    store.updateSensors(sensorState);

    // Fault sync
    const faultFromSensors = this.sensors.faultState;
    store.setFault('jamFault', faultFromSensors.jamFault);
    store.setFault('sensorFault', faultFromSensors.sensorFault);
    store.setFault('motorFault', this.motor.hasError);

    // Check jammed state
    if (this.sensors.isJammed && store.systemState !== 'EMERGENCY_STOP') {
      if (store.systemState !== 'JAM') {
        store.setSystemState('JAM');
        store.addEvent({
          type: 'JAM',
          description: 'Jam detected — dispensing halted',
          severity: 'ERROR',
          status: 'FAILED',
        });
      }
    }

    // Auto-mode scheduler
    if (mode === 'AUTO' && !emergencyStopActive && !this.dispenserRunning) {
      const minute = this.simTime.getMinutes() + this.simTime.getHours() * 60;
      if (minute !== this.lastMinute) {
        this.lastMinute = minute;
        this.dispensedSchedulesThisMinute.clear();
      }
      this.checkSchedules(schedules);
    }

    this.animFrameId = requestAnimationFrame(this.tick);
  };

  private checkSchedules(schedules: DoseSchedule[]): void {
    const h = this.simTime.getHours().toString().padStart(2, '0');
    const m = this.simTime.getMinutes().toString().padStart(2, '0');
    const currentTime = `${h}:${m}`;

    for (const schedule of schedules) {
      if (
        schedule.enabled &&
        schedule.time === currentTime &&
        !this.dispensedSchedulesThisMinute.has(schedule.id)
      ) {
        this.dispensedSchedulesThisMinute.add(schedule.id);
        this.executeDispense(schedule.slotId, schedule.medicineId, schedule.id);
        break; // handle one at a time
      }
    }
  }

  async executeDispense(
    targetSlot: number,
    medicineId: string,
    _scheduleId?: string
  ): Promise<void> {
    if (this.dispenserRunning) return;

    const store = useSimulationStore.getState();

    // Safety validation
    const targetSlotData = store.slots.find((s) => s.id === targetSlot);
    const safetyError = DispensingSequencer.validateSafety({
      systemState: store.systemState,
      isEmergencyStop: store.emergencyStopActive,
      motorHasError: this.motor.hasError,
      targetSlot,
      targetSlotData,
      isJammed: this.sensors.isJammed,
      isSensorFaulted: this.sensors.isFaulted,
    });

    if (safetyError) {
      store.addEvent({
        type: 'DOSE_FAILED',
        description: `Dispense blocked: ${safetyError}`,
        severity: 'ERROR',
        status: 'FAILED',
        slotId: targetSlot,
        medicineId,
      });
      store.setFault('emptySlotFault', targetSlotData?.quantity === 0);
      return;
    }

    this.dispenserRunning = true;
    store.setIsDispensing(true);
    store.setActiveDispenseSlot(targetSlot);

    const steps = createDispenseSteps();
    store.setDispenseSteps(steps);

    const completeStep = (step: number) => store.updateDispenseStep(step, 'DONE');
    const startStep = (step: number) => store.updateDispenseStep(step, 'IN_PROGRESS');
    const delay = (ms: number) =>
      new Promise<void>((resolve) => setTimeout(
        resolve,
        (ms * (store.settings.dispensingInterval / 2)) / store.settings.simulationSpeed
      ));

    try {
      // Steps 1-5: Validation & planning
      store.setSystemState('ROTATING');
      startStep(1); await delay(200); completeStep(1);
      startStep(2); await delay(200); completeStep(2);
      startStep(3); await delay(200); completeStep(3);
      startStep(4); await delay(200); completeStep(4);
      startStep(5); await delay(200); completeStep(5);

      // Step 6: Rotate disc
      startStep(6);
      store.setSystemState('ROTATING');
      store.updateMotor({
        targetSlot,
        targetAngle: getSlotAngle(targetSlot),
        direction: getRotationDirection(getSlotAtAngle(this.motor.angle), targetSlot),
      });
      store.addEvent({
        type: 'MOTOR_MOVEMENT',
        description: `Rotating to slot ${targetSlot}`,
        severity: 'INFO',
        status: 'OK',
        slotId: targetSlot,
      });

      // Wait for motor to reach target
      await new Promise<void>((resolve) => {
        const targetAngle = getSlotAngle(targetSlot);
        const direction = getRotationDirection(
          getSlotAtAngle(this.motor.angle),
          targetSlot
        );
        this.motor.rotateTo(targetAngle, direction === 'STOPPED' ? 'CW' : direction, resolve);
      });
      completeStep(6);

      // Steps 7-8: Position confirmed
      startStep(7); await delay(300);
      store.setSystemState('POSITIONING');
      completeStep(7);
      startStep(8); await delay(200); completeStep(8);

      // Steps 9-11: Dispense
      store.setSystemState('DISPENSING');
      startStep(9); await delay(400); completeStep(9);
      startStep(10); await delay(400); completeStep(10);
      startStep(11); await delay(400); completeStep(11);

      // Step 12: Sensor activation
      startStep(12);
      store.setSystemState('VERIFYING');
      this.sensors.triggerTabletDetection();
      await delay(400);
      const tabletDetected = this.sensors.readTabletSensor() === 'DETECTED';
      this.sensors.clearTabletDetection();
      completeStep(12);

      // Step 13: Confirm
      startStep(13);
      if (!tabletDetected) throw new Error('Tablet detection failed');
      await delay(200);
      completeStep(13);

      // Check multiple tablets fault
      if (store.faults.multipleTabletFault) {
        throw new Error('CRITICAL ERROR: MULTIPLE TABLETS DETECTED IN POCKET');
      }

      // Step 14: Update inventory & collection tray
      startStep(14);
      store.decrementSlot(targetSlot);
      store.addTrayItem({
        medicineName: targetSlotData?.medicineName ?? 'Medicine Dose',
        type: store.dispenserType,
      });
      await delay(200);
      completeStep(14);

      // Step 15: Record event
      startStep(15);
      store.recordDispenseResult(true);
      store.addEvent({
        type: 'DOSE_DISPENSED',
        description: `${store.dispenserType === 'CAPSULE' ? 'Capsule' : 'Tablet'} dispensed from slot ${targetSlot} (${targetSlotData?.medicineName ?? medicineId}) into Collection Tray`,
        severity: 'INFO',
        status: 'OK',
        slotId: targetSlot,
        medicineId,
      });
      await delay(200);
      completeStep(15);

      // Step 16: Return home
      startStep(16);
      store.setSystemState('RETURNING_HOME');
      await new Promise<void>((resolve) => this.motor.home(resolve));
      store.addEvent({
        type: 'HOME_REACHED',
        description: 'Disc returned to home position',
        severity: 'INFO',
        status: 'OK',
      });
      completeStep(16);

      // Step 17: Ready
      startStep(17);
      store.setSystemState('READY');
      await delay(200);
      completeStep(17);

      // Check low stock
      const updatedSlot = useSimulationStore.getState().slots.find((s) => s.id === targetSlot);
      if (updatedSlot && updatedSlot.quantity <= 3) {
        store.addEvent({
          type: 'LOW_INVENTORY',
          description: `Slot ${targetSlot} low on tablets (${updatedSlot.quantity} remaining)`,
          severity: 'WARNING',
          status: 'OK',
          slotId: targetSlot,
        });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      store.setSystemState('ERROR');
      store.recordDispenseResult(false);
      store.addEvent({
        type: 'DOSE_FAILED',
        description: `Dispense failed: ${message}`,
        severity: 'ERROR',
        status: 'FAILED',
        slotId: targetSlot,
        medicineId,
      });
      // Mark remaining steps failed
      store.dispenseSteps.forEach((step) => {
        if (step.status === 'PENDING' || step.status === 'IN_PROGRESS') {
          store.updateDispenseStep(step.step, 'FAILED');
        }
      });
    } finally {
      this.dispenserRunning = false;
      store.setIsDispensing(false);
      store.setActiveDispenseSlot(null);
    }
  }

  // --- Public control methods ---

  async emergencyStop(): Promise<void> {
    this.motor.emergencyStop();
    this.dispenserRunning = false;
    useSimulationStore.getState().triggerEmergencyStop();
  }

  async resetSystem(): Promise<void> {
    this.motor.reset();
    this.sensors.clearAllFaults();
    this.dispenserRunning = false;
    useSimulationStore.getState().resetEmergencyStop();
  }

  async homeDisc(): Promise<void> {
    const store = useSimulationStore.getState();
    if (store.emergencyStopActive) return;
    store.setSystemState('RETURNING_HOME');
    return new Promise<void>((resolve) => {
      this.motor.home(() => {
        store.setSystemState('READY');
        store.addEvent({
          type: 'HOME_REACHED',
          description: 'Manual home command — disc at home position',
          severity: 'INFO',
          status: 'OK',
        });
        resolve();
      });
    });
  }

  rotateLeft(): void {
    const store = useSimulationStore.getState();
    if (store.emergencyStopActive || this.dispenserRunning) return;
    const currentSlot = getSlotAtAngle(this.motor.angle);
    const nextSlot = currentSlot === 1 ? 10 : currentSlot - 1;
    this.motor.rotateTo(getSlotAngle(nextSlot), 'CCW', () => {
      store.addEvent({
        type: 'MOTOR_MOVEMENT',
        description: `Manual CCW rotation to slot ${nextSlot}`,
        severity: 'INFO',
        status: 'OK',
        slotId: nextSlot,
      });
    });
  }

  rotateRight(): void {
    const store = useSimulationStore.getState();
    if (store.emergencyStopActive || this.dispenserRunning) return;
    const currentSlot = getSlotAtAngle(this.motor.angle);
    const nextSlot = (currentSlot % 10) + 1;
    this.motor.rotateTo(getSlotAngle(nextSlot), 'CW', () => {
      store.addEvent({
        type: 'MOTOR_MOVEMENT',
        description: `Manual CW rotation to slot ${nextSlot}`,
        severity: 'INFO',
        status: 'OK',
        slotId: nextSlot,
      });
    });
  }

  goToSlot(slot: number): void {
    const store = useSimulationStore.getState();
    if (store.emergencyStopActive || this.dispenserRunning) return;
    const direction = getRotationDirection(getSlotAtAngle(this.motor.angle), slot);
    if (direction === 'STOPPED') return;
    this.motor.rotateTo(getSlotAngle(slot), direction, () => {
      store.addEvent({
        type: 'SLOT_REACHED',
        description: `Manual navigation — arrived at slot ${slot}`,
        severity: 'INFO',
        status: 'OK',
        slotId: slot,
      });
    });
  }

  injectFault(fault: 'jam' | 'sensor' | 'motor' | 'missedDetection' | 'multipleTablets'): void {
    const store = useSimulationStore.getState();
    switch (fault) {
      case 'jam':
        this.sensors.injectJamFault(true);
        store.setFault('jamFault', true);
        store.setSystemState('JAM');
        store.addEvent({ type: 'JAM', description: 'Jam fault injected', severity: 'ERROR', status: 'FAILED' });
        break;
      case 'sensor':
        this.sensors.injectTabletSensorFault(true);
        store.setFault('sensorFault', true);
        store.addEvent({ type: 'SENSOR_ACTIVATION', description: 'Sensor fault injected', severity: 'ERROR', status: 'FAILED' });
        break;
      case 'motor':
        this.motor.setError(true);
        store.setFault('motorFault', true);
        store.setSystemState('ERROR');
        store.addEvent({ type: 'DOSE_FAILED', description: 'Motor fault injected', severity: 'ERROR', status: 'FAILED' });
        break;
      case 'missedDetection':
        this.sensors.injectTabletSensorFault(true);
        store.setFault('missedDetectionFault', true);
        store.addEvent({ type: 'SENSOR_ACTIVATION', description: 'Missed detection fault injected', severity: 'WARNING', status: 'FAILED' });
        break;
      case 'multipleTablets':
        store.setFault('multipleTabletFault', true);
        store.setSystemState('ERROR');
        store.addEvent({
          type: 'DOSE_FAILED',
          description: 'CRITICAL ERROR: MULTIPLE TABLETS DETECTED IN POCKET',
          severity: 'CRITICAL',
          status: 'FAILED',
        });
        break;
    }
  }

  clearFaults(): void {
    this.motor.setError(false);
    this.sensors.clearAllFaults();
    this.dispenserRunning = false;
    const store = useSimulationStore.getState();
    store.clearAllFaults();
    if (store.systemState === 'JAM' || store.systemState === 'ERROR') {
      store.setSystemState('READY');
    }
    store.addEvent({
      type: 'FAULT_RECOVERY',
      description: 'All faults cleared — system recovered',
      severity: 'INFO',
      status: 'OK',
    });
  }

  /**
   * RUN FULL DEMO — Automated end-to-end Virtual Prototype demonstration sequence.
   * Lifecycle: System Init -> Home -> Select Slot 4 -> Move Disc -> Pocket Capture -> Rotate 36° -> Align Outlet -> Open Gate -> Drop -> Sensor Confirm -> Update Inventory -> Return Home -> SUCCESS!
   */
  async runFullDemo(): Promise<void> {
    const store = useSimulationStore.getState();
    if (store.isDemoRunning || this.dispenserRunning) return;

    store.setDemoState(true, 5, 'Initializing Demo Sequence...');
    const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

    try {
      // Step 1: System Homing
      store.setDemoState(true, 15, 'Homing Rotary Disc...');
      await this.homeDisc();
      await delay(500);

      // Step 2: Target Slot Selection (Slot 4)
      const targetSlot = 4;
      store.setDemoState(true, 30, `Targeting Slot ${targetSlot} (Medicine Alpha)...`);
      store.setActiveDispenseSlot(targetSlot);
      await delay(600);

      // Step 3: Disc Movement & Single Pocket Capture
      store.setDemoState(true, 50, 'Single Pocket Capturing 1 Dose...');
      store.setActiveSequenceStep(2);
      await delay(600);

      // Step 4: Execute Dispense
      store.setDemoState(true, 75, 'Executing Single Tablet Dispense...');
      const slotData = store.slots.find((s) => s.id === targetSlot);
      await this.executeDispense(targetSlot, slotData?.medicineId ?? 'med-a');

      // Step 5: Demo Completion & Success
      store.setDemoState(true, 100, 'DEMO COMPLETE — Dose Dispensed & Verified!');
      store.addEvent({
        type: 'DISPENSE_COMPLETE',
        description: 'Automated Full Demonstration completed successfully!',
        severity: 'INFO',
        status: 'OK',
      });
      await delay(1500);
    } catch (err) {
      store.setDemoState(true, 100, `Demo Interrupted: ${err instanceof Error ? err.message : 'Error'}`);
    } finally {
      store.setDemoState(false, 0, 'IDLE');
    }
  }

  getMotorInstance(): MotorSimulator { return this.motor; }
  getSensorInstance(): SensorSimulator { return this.sensors; }
}

// Singleton engine instance
export const simulationEngine = new SimulationEngine();
