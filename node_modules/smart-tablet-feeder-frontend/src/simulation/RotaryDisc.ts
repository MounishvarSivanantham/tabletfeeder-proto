/**
 * RotaryDisc - Core positional logic for the 10-slot rotary tablet feeder disc.
 *
 * The disc has 10 equally spaced slots at 36° intervals.
 * Slot 1 is at 0°, Slot 2 at 36°, ..., Slot 10 at 324°.
 * The dispense position is always at 0° (Slot 1's home angle).
 */

export const TOTAL_SLOTS = 10;
export const ANGLE_PER_SLOT = 360 / TOTAL_SLOTS; // 36°

/**
 * Returns the absolute angle (degrees) for a given slot number (1-10).
 */
export function getSlotAngle(slot: number): number {
  if (slot < 1 || slot > TOTAL_SLOTS) {
    throw new Error(`Invalid slot number: ${slot}. Must be 1–${TOTAL_SLOTS}`);
  }
  return ((slot - 1) * ANGLE_PER_SLOT) % 360;
}

/**
 * Returns the slot number at a given angle.
 * Angle is normalized to [0, 360).
 */
export function getSlotAtAngle(angle: number): number {
  const normalized = ((angle % 360) + 360) % 360;
  return Math.round(normalized / ANGLE_PER_SLOT) % TOTAL_SLOTS + 1;
}

/**
 * Computes the shortest rotation (in degrees) from currentSlot to targetSlot.
 * Returns positive for CW, negative for CCW.
 * Chooses the direction with the smaller absolute angle delta.
 */
export function getShortestRotation(currentSlot: number, targetSlot: number): number {
  const currentAngle = getSlotAngle(currentSlot);
  const targetAngle = getSlotAngle(targetSlot);

  let delta = targetAngle - currentAngle;

  // Normalize to [-180, +180] to pick shortest path
  if (delta > 180) delta -= 360;
  if (delta < -180) delta += 360;

  return delta; // positive = CW, negative = CCW
}

/**
 * Returns the number of slots to traverse from current to target (shortest path).
 */
export function getSlotDistance(currentSlot: number, targetSlot: number): number {
  const delta = Math.abs(getShortestRotation(currentSlot, targetSlot));
  return Math.round(delta / ANGLE_PER_SLOT);
}

/**
 * Returns 'CW' | 'CCW' | 'STOPPED' direction for shortest path.
 */
export function getRotationDirection(currentSlot: number, targetSlot: number): 'CW' | 'CCW' | 'STOPPED' {
  if (currentSlot === targetSlot) return 'STOPPED';
  const delta = getShortestRotation(currentSlot, targetSlot);
  return delta > 0 ? 'CW' : 'CCW';
}

/**
 * Determines the next slot when stepping in a given direction.
 */
export function getNextSlot(currentSlot: number, direction: 'CW' | 'CCW'): number {
  if (direction === 'CW') {
    return (currentSlot % TOTAL_SLOTS) + 1;
  } else {
    return currentSlot === 1 ? TOTAL_SLOTS : currentSlot - 1;
  }
}

/**
 * Interpolates angle during rotation for smooth animation.
 * @param currentAngle Current disc angle in degrees
 * @param targetAngle Target disc angle in degrees
 * @param speed Degrees per animation frame (higher = faster)
 * @returns New angle, clamped to target if within tolerance
 */
export function interpolateAngle(
  currentAngle: number,
  targetAngle: number,
  speed: number
): { angle: number; reached: boolean } {
  // Normalize angles
  const c = ((currentAngle % 360) + 360) % 360;
  const t = ((targetAngle % 360) + 360) % 360;

  let delta = t - c;
  if (delta > 180) delta -= 360;
  if (delta < -180) delta += 360;

  if (Math.abs(delta) <= speed) {
    return { angle: t, reached: true };
  }

  const step = delta > 0 ? speed : -speed;
  return { angle: ((c + step) % 360 + 360) % 360, reached: false };
}

/**
 * Checks whether the disc is at the dispense position (within tolerance).
 * The dispense position aligns with Slot 1 (0°).
 */
export function isAtDispensePosition(currentAngle: number, toleranceDeg = 1): boolean {
  const normalized = ((currentAngle % 360) + 360) % 360;
  return normalized <= toleranceDeg || normalized >= 360 - toleranceDeg;
}

/**
 * Returns all slot metadata for UI rendering.
 */
export function getAllSlotAngles(): Array<{ slot: number; angle: number }> {
  return Array.from({ length: TOTAL_SLOTS }, (_, i) => ({
    slot: i + 1,
    angle: getSlotAngle(i + 1),
  }));
}
