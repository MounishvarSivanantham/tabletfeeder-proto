import { describe, it, expect } from 'vitest';
import {
  getSlotAngle,
  getSlotAtAngle,
  getShortestRotation,
  getSlotDistance,
  getRotationDirection,
  interpolateAngle,
  isAtDispensePosition,
} from '../simulation/RotaryDisc';

describe('RotaryDisc positional and rotational logic', () => {
  it('calculates accurate angles for all 10 slots (36 deg per slot)', () => {
    expect(getSlotAngle(1)).toBe(0);
    expect(getSlotAngle(2)).toBe(36);
    expect(getSlotAngle(3)).toBe(72);
    expect(getSlotAngle(5)).toBe(144);
    expect(getSlotAngle(10)).toBe(324);
  });

  it('throws error for invalid slot numbers', () => {
    expect(() => getSlotAngle(0)).toThrow();
    expect(() => getSlotAngle(11)).toThrow();
  });

  it('determines the slot number corresponding to an angle', () => {
    expect(getSlotAtAngle(0)).toBe(1);
    expect(getSlotAtAngle(36)).toBe(2);
    expect(getSlotAtAngle(350)).toBe(1);
    expect(getSlotAtAngle(71)).toBe(3);
    expect(getSlotAtAngle(324)).toBe(10);
  });

  it('finds shortest rotation path between slots (CW vs CCW)', () => {
    // Slot 1 to 2 -> +36° (CW)
    expect(getShortestRotation(1, 2)).toBe(36);
    expect(getRotationDirection(1, 2)).toBe('CW');

    // Slot 1 to 10 -> -36° (CCW, shorter than +324°)
    expect(getShortestRotation(1, 10)).toBe(-36);
    expect(getRotationDirection(1, 10)).toBe('CCW');

    // Slot 5 to 8 -> +108°
    expect(getShortestRotation(5, 8)).toBe(108);
    expect(getRotationDirection(5, 8)).toBe('CW');

    // Slot 8 to 2 -> +144° (shorter than -216°)
    expect(getShortestRotation(8, 2)).toBe(144);

    // Slot 1 to 1 -> 0° STOPPED
    expect(getShortestRotation(1, 1)).toBe(0);
    expect(getRotationDirection(1, 1)).toBe('STOPPED');
  });

  it('calculates slot distances accurately', () => {
    expect(getSlotDistance(1, 2)).toBe(1);
    expect(getSlotDistance(1, 10)).toBe(1);
    expect(getSlotDistance(1, 6)).toBe(5);
  });

  it('interpolates angles smoothly towards target angle', () => {
    const step1 = interpolateAngle(0, 36, 10);
    expect(step1.reached).toBe(false);
    expect(step1.angle).toBe(10);

    const stepFinal = interpolateAngle(34, 36, 5);
    expect(stepFinal.reached).toBe(true);
    expect(stepFinal.angle).toBe(36);
  });

  it('evaluates dispense position within tolerance', () => {
    expect(isAtDispensePosition(0)).toBe(true);
    expect(isAtDispensePosition(359.5)).toBe(true);
    expect(isAtDispensePosition(0.5)).toBe(true);
    expect(isAtDispensePosition(36)).toBe(false);
  });
});
