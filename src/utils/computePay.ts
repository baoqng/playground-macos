// bloom-deps:
import { Shift, WEEKDAYS } from '../types';

export function computePay(shift: Shift, hourlyWageCents: number): number {
  if (shift === null || shift === undefined) {
    throw new Error('shift must not be null or undefined');
  }

  const parseTime = (timeStr: string): { hour: number; minute: number } => {
    const [hourStr, minuteStr] = timeStr.split(':');
    return { hour: parseInt(hourStr, 10), minute: parseInt(minuteStr, 10) };
  };

  const start = parseTime(shift.startTime);
  const end = parseTime(shift.endTime);

  const startTotalMinutes = start.hour * 60 + start.minute;
  let endTotalMinutes = end.hour * 60 + end.minute;

  if (endTotalMinutes <= startTotalMinutes) {
    endTotalMinutes += 24 * 60;
  }

  const startDayIndex = WEEKDAYS.indexOf(shift.weekday);

  let totalPay = 0;

  for (let m = startTotalMinutes; m < endTotalMinutes; m++) {
    const minuteOfDay = m % (24 * 60);
    const hour = Math.floor(minuteOfDay / 60);
    const crossedMidnight = m >= 24 * 60;
    const dayIndex = crossedMidnight
      ? (startDayIndex + 1) % 7
      : startDayIndex;

    const weekday = WEEKDAYS[dayIndex];

    let surcharge: number;

    if (weekday === 'Sunday') {
      surcharge = 0.5;
    } else if (hour >= 23 || hour < 6) {
      surcharge = 0.25;
    } else {
      surcharge = 0;
    }

    totalPay += (1 / 60) * hourlyWageCents * (1 + surcharge);
  }

  return Math.round(totalPay);
}