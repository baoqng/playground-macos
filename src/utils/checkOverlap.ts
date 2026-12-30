// bloom-deps:
import { Shift } from '../types';
import { getShiftAbsoluteInterval } from './getShiftAbsoluteInterval';

export function checkOverlap(shiftA: Shift, shiftB: Shift): boolean {
  if (shiftA.id === shiftB.id) {
    return false;
  }

  const intervalA = getShiftAbsoluteInterval(shiftA);
  const intervalB = getShiftAbsoluteInterval(shiftB);

  return intervalA.start < intervalB.end && intervalB.start < intervalA.end;
}