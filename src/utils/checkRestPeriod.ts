// bloom-deps:
import { Shift } from '../types';
import { getShiftAbsoluteInterval } from './getShiftAbsoluteInterval';

export function checkRestPeriod(shiftA: Shift, shiftB: Shift): boolean {
  if (shiftA.id === shiftB.id) {
    return true;
  }

  const intervalA = getShiftAbsoluteInterval(shiftA);
  const intervalB = getShiftAbsoluteInterval(shiftB);

  const gap1 = intervalB.start - intervalA.end;
  const gap2 = intervalA.start - intervalB.end;

  const nonNegativeGaps = [gap1, gap2].filter(g => g >= 0);

  if (nonNegativeGaps.length === 0) {
    return false;
  }

  const minGap = Math.min(...nonNegativeGaps);

  return minGap >= 660;
}