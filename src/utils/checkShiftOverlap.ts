// bloom-deps:
import { Shift } from '../types';
import { getShiftAbsoluteSpan } from './getShiftAbsoluteSpan';

export function checkShiftOverlap(shiftA: Shift, shiftB: Shift): boolean {
  const spanA = getShiftAbsoluteSpan(shiftA);
  const spanB = getShiftAbsoluteSpan(shiftB);
  return spanA.startMinute < spanB.endMinute && spanB.startMinute < spanA.endMinute;
}