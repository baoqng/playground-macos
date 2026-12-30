// bloom-deps:
import { Weekday, WEEKDAYS } from '../types';

export function getShiftEndDay(weekday: Weekday, startTime: number, endTime: number): Weekday {
  if (endTime > startTime) {
    return weekday;
  }
  const currentIndex = WEEKDAYS.indexOf(weekday);
  return WEEKDAYS[(currentIndex + 1) % 7];
}