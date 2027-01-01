// bloom-deps:
import { Shift, WEEKDAYS } from '../types';
import { timeToMinutes } from './timeToMinutes';

export function getShiftAbsoluteSpan(shift: Shift): { startMinute: number; endMinute: number } {
  const dayIndex = WEEKDAYS.indexOf(shift.weekday);
  const startMinute = dayIndex * 1440 + timeToMinutes(shift.startTime);
  let endMinute = dayIndex * 1440 + timeToMinutes(shift.endTime);

  if (endMinute <= startMinute) {
    endMinute += 1440;
  }

  return { startMinute, endMinute };
}