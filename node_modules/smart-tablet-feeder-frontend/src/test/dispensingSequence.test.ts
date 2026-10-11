import { describe, it, expect } from 'vitest';
import { DispensingSequencer } from '../simulation/DispensingSequencer';
import type { TabletSlot } from '../types';

describe('DispensingSequencer Safety and Logic', () => {
  const sampleSlot: TabletSlot = {
    id: 3,
    medicineId: 'med-c',
    medicineName: 'Medicine Gamma',
    quantity: 5,
    capacity: 10,
    occupied: true,
    lowStock: false,
  };

  it('approves dispensing when all preconditions pass', () => {
    const error = DispensingSequencer.validateSafety({
      systemState: 'READY',
      isEmergencyStop: false,
      motorHasError: false,
      targetSlot: 3,
      targetSlotData: sampleSlot,
      isJammed: false,
      isSensorFaulted: false,
    });
    expect(error).toBeNull();
  });

  it('rejects dispensing when emergency stop is active', () => {
    const error = DispensingSequencer.validateSafety({
      systemState: 'EMERGENCY_STOP',
      isEmergencyStop: true,
      motorHasError: false,
      targetSlot: 3,
      targetSlotData: sampleSlot,
      isJammed: false,
      isSensorFaulted: false,
    });
    expect(error).toContain('Emergency stop');
  });

  it('rejects dispensing when slot is empty (quantity 0)', () => {
    const emptySlot: TabletSlot = { ...sampleSlot, quantity: 0, occupied: false };
    const error = DispensingSequencer.validateSafety({
      systemState: 'READY',
      isEmergencyStop: false,
      motorHasError: false,
      targetSlot: 3,
      targetSlotData: emptySlot,
      isJammed: false,
      isSensorFaulted: false,
    });
    expect(error).toContain('empty');
  });

  it('rejects dispensing if jam is detected', () => {
    const error = DispensingSequencer.validateSafety({
      systemState: 'JAM',
      isEmergencyStop: false,
      motorHasError: false,
      targetSlot: 3,
      targetSlotData: sampleSlot,
      isJammed: true,
      isSensorFaulted: false,
    });
    expect(error).toContain('Jam detected');
  });

  it('rejects dispensing if sensors are faulted', () => {
    const error = DispensingSequencer.validateSafety({
      systemState: 'READY',
      isEmergencyStop: false,
      motorHasError: false,
      targetSlot: 3,
      targetSlotData: sampleSlot,
      isJammed: false,
      isSensorFaulted: true,
    });
    expect(error).toContain('Sensor fault');
  });

  it('rejects invalid slot numbers (< 1 or > 10)', () => {
    const error = DispensingSequencer.validateSafety({
      systemState: 'READY',
      isEmergencyStop: false,
      motorHasError: false,
      targetSlot: 15,
      targetSlotData: sampleSlot,
      isJammed: false,
      isSensorFaulted: false,
    });
    expect(error).toContain('Invalid target slot');
  });
});
