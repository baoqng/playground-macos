// bloom-deps:
import { Shift, WEEKDAY_ORDER } from '../types';
import { timeToMinutes } from './timeToMinutes';

export function getShiftAbsoluteInterval(shift: Shift): { start: number; end: number } {
  const dayOffset = WEEKDAY_ORDER[shift.weekday];
  const startMinutes = timeToMinutes(shift.startTime);
  const endMinutes = timeToMinutes(shift.endTime);

  const start = dayOffset * 1440 + startMinutes;
  let end = dayOffset * 1440 + endMinutes;

  if (endMinutes === startMinutes) {
    end = start;
  } else if (endMinutes < startMinutes) {
    end += 1440;
  }

  return { start, end };
}