// bloom-deps:
import { Shift } from '../types';
import { getShiftAbsoluteSpan } from './getShiftAbsoluteSpan';
import { checkShiftOverlap } from './checkShiftOverlap';

export function checkRestPeriod(shiftA: Shift, shiftB: Shift): boolean {
  if (checkShiftOverlap(shiftA, shiftB)) {
    return false;
  }

  const spanA = getShiftAbsoluteSpan(shiftA);
  const spanB = getShiftAbsoluteSpan(shiftB);

  const gapAtoB = (spanB.startMinute - spanA.endMinute + 10080) % 10080;
  const gapBtoA = (spanA.startMinute - spanB.endMinute + 10080) % 10080;

  const restGap = Math.min(gapAtoB, gapBtoA);

  return restGap >= 660;
}