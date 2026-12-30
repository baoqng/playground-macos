// bloom-deps:
import { Shift } from '../types';
import { WEEKDAY_ORDER } from '../types';

export function getShiftAbsoluteInterval(shift: Shift): { start: number; end: number } {
  const dayIndex = WEEKDAY_ORDER.indexOf(shift.weekday);
  const start = dayIndex * 1440 + shift.startTime;
  const end = shift.endTime <= shift.startTime
    ? (dayIndex + 1) * 1440 + shift.endTime
    : dayIndex * 1440 + shift.endTime;
  return { start, end };
}