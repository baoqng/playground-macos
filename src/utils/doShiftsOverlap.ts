// bloom-deps:
import { Weekday, WEEKDAY_ORDER } from '../types';

export function doShiftsOverlap(
  shiftA: { weekday: Weekday; startTime: number; endTime: number },
  shiftB: { weekday: Weekday; startTime: number; endTime: number }
): boolean {
  const dayIndexA = WEEKDAY_ORDER.indexOf(shiftA.weekday);
  const dayIndexB = WEEKDAY_ORDER.indexOf(shiftB.weekday);

  const absStartA = dayIndexA * 24 + shiftA.startTime;
  const absEndA = shiftA.endTime > shiftA.startTime
    ? dayIndexA * 24 + shiftA.endTime
    : (dayIndexA + 1) * 24 + shiftA.endTime;

  const absStartB = dayIndexB * 24 + shiftB.startTime;
  const absEndB = shiftB.endTime > shiftB.startTime
    ? dayIndexB * 24 + shiftB.endTime
    : (dayIndexB + 1) * 24 + shiftB.endTime;

  return absStartA < absEndB && absStartB < absEndA;
}