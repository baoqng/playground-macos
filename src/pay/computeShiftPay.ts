// bloom-deps:
import { Shift, WEEKDAYS, WEEKDAY_ORDER } from '../types';
import { timeToMinutes } from '../utils/timeToMinutes';

export function computeShiftPay(shift: Shift, hourlyWage: number): number {
  const startMinutes = timeToMinutes(shift.startTime);
  const endMinutes = timeToMinutes(shift.endTime);

  if (startMinutes === endMinutes) {
    return 0;
  }

  const duration = startMinutes < endMinutes
    ? endMinutes - startMinutes
    : 1440 - startMinutes + endMinutes;

  const startDayIndex = WEEKDAY_ORDER[shift.weekday];
  const nextDayIndex = (startDayIndex + 1) % 7;
  const nextDay = WEEKDAYS[nextDayIndex];

  const ratePerMinute = hourlyWage / 60;
  let total = 0;

  for (let i = 0; i < duration; i++) {
    const timeOfDay = (startMinutes + i) % 1440;
    const isAfterMidnight = (startMinutes + i) >= 1440;
    const currentDay = isAfterMidnight ? nextDay : shift.weekday;

    const isSunday = currentDay === 'sunday';
    const isNight = timeOfDay >= 1380 || timeOfDay < 360;

    let multiplier: number;
    if (isSunday) {
      multiplier = 1.5;
    } else if (isNight) {
      multiplier = 1.25;
    } else {
      multiplier = 1.0;
    }

    total += ratePerMinute * multiplier;
  }

  return Math.round(total * 100) / 100;
}