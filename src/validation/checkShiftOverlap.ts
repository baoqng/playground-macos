import { Shift, ValidationError } from '../types';
import { getShiftAbsoluteInterval } from '../utils/getShiftAbsoluteInterval';

export function checkShiftOverlap(newShift: Shift, existingShifts: Shift[]): ValidationError | null {
  const { start: s1, end: e1 } = getShiftAbsoluteInterval(newShift);

  // Zero-duration shift (start === end) cannot overlap with anything
  if (s1 === e1) {
    return null;
  }

  for (const existingShift of existingShifts) {
    const { start: s2, end: e2 } = getShiftAbsoluteInterval(existingShift);

    // Zero-duration existing shift cannot overlap with anything
    if (s2 === e2) {
      continue;
    }

    if (s1 < e2 && s2 < e1) {
      return { rule: 'SHIFT_OVERLAP', message: 'Shift overlaps with an existing shift' };
    }
  }

  return null;
}