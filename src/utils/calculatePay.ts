// bloom-deps:
import { Shift, WEEKDAYS } from '../types';

export function calculatePay(shift: Shift, hourlyWage: number): number {
  const crossesMidnight = shift.endTime <= shift.startTime;
  const totalHours = crossesMidnight
    ? (24 - shift.startTime) + shift.endTime
    : shift.endTime - shift.startTime;

  let total = 0;

  for (let i = 0; i < totalHours; i++) {
    const H = (shift.startTime + i) % 24;
    const postMidnight = crossesMidnight && H < shift.startTime;

    let effectiveWeekday: string;
    if (postMidnight && shift.weekday === 'sunday' && H < 6) {
      effectiveWeekday = 'sunday';
    } else if (postMidnight) {
      effectiveWeekday = WEEKDAYS[(WEEKDAYS.indexOf(shift.weekday) + 1) % 7];
    } else {
      effectiveWeekday = shift.weekday;
    }

    const isNight = H >= 23 || H < 6;
    const isSunday = effectiveWeekday === 'sunday';

    let multiplier: number;
    if (isSunday) {
      multiplier = 1.50;
    } else if (isNight) {
      multiplier = 1.25;
    } else {
      multiplier = 1.0;
    }

    total += hourlyWage * multiplier;
  }

  return total;
}