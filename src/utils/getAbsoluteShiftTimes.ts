// bloom-deps:
import { Weekday, WEEKDAY_ORDER } from '../types';

export function getAbsoluteShiftTimes(
  shift: { weekday: Weekday; startTime: number; endTime: number }
): { absStart: number; absEnd: number } {
  const dayIndex = WEEKDAY_ORDER.indexOf(shift.weekday);
  const absStart = dayIndex * 24 + shift.startTime;
  const absEnd =
    shift.endTime > shift.startTime
      ? dayIndex * 24 + shift.endTime
      : (dayIndex + 1) * 24 + shift.endTime;
  return { absStart, absEnd };
}