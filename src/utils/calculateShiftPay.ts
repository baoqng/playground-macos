// bloom-deps:
import { Weekday } from '../types';

export function calculateShiftPay(
  weekday: Weekday,
  startTime: number,
  endTime: number,
  hourlyWage: number
): number {
  const isSunday = weekday === 'Sunday';
  const duration = startTime === endTime ? 24 : (endTime - startTime + 24) % 24;

  let totalPay = 0;

  for (let i = 0; i < duration; i++) {
    const H = (startTime + i) % 24;
    let rate: number;

    if (isSunday) {
      rate = hourlyWage * 1.50;
    } else if (H >= 23 || H < 6) {
      rate = hourlyWage * 1.25;
    } else {
      rate = hourlyWage * 1.0;
    }

    totalPay += rate;
  }

  return totalPay;
}