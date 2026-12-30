// bloom-deps:
import { Shift, WEEKDAYS } from '../types';

export function shiftsOverlap(shiftA: Shift, shiftB: Shift): boolean {
  const dayIndexA = WEEKDAYS.indexOf(shiftA.weekday);
  const dayIndexB = WEEKDAYS.indexOf(shiftB.weekday);

  const absoluteStartA = dayIndexA * 24 + shiftA.startTime;
  const absoluteEndA = dayIndexA * 24 + (shiftA.endTime > shiftA.startTime ? shiftA.endTime : 24 + shiftA.endTime);

  const absoluteStartB = dayIndexB * 24 + shiftB.startTime;
  const absoluteEndB = dayIndexB * 24 + (shiftB.endTime > shiftB.startTime ? shiftB.endTime : 24 + shiftB.endTime);

  return absoluteStartA < absoluteEndB && absoluteStartB < absoluteEndA;
}