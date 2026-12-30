// bloom-deps:
import { Shift } from '../types';
import { WEEKDAY_ORDER } from '../types';

export function calculateShiftPay(shift: Shift, hourlyWageCents: number): number {
  const startTime = shift.startTime;
  const endTime = shift.endTime;

  const crossesMidnight = endTime <= startTime;

  const idx = WEEKDAY_ORDER.indexOf(shift.weekday);
  const nextDayWeekday = WEEKDAY_ORDER[(idx + 1) % 7];

  let total = 0;

  if (!crossesMidnight) {
    // Shift stays within the same calendar day
    // Duration: endTime - startTime minutes
    const duration = endTime - startTime;
    for (let m = startTime; m < startTime + duration; m++) {
      const timeOfDay = m; // m is already in [startTime, endTime)
      const isNight = timeOfDay >= 1380 || timeOfDay < 360;
      const isSunday = shift.weekday === 'Sunday';
      let rate: number;
      if (isSunday) {
        rate = 1.5;
      } else if (isNight) {
        rate = 1.25;
      } else {
        rate = 1.0;
      }
      total += hourlyWageCents * rate / 60;
    }
  } else {
    // Shift crosses midnight
    // Minutes [startTime, 1440) are on shift.weekday
    for (let m = startTime; m < 1440; m++) {
      const timeOfDay = m;
      const isNight = timeOfDay >= 1380 || timeOfDay < 360;
      const isSunday = shift.weekday === 'Sunday';
      let rate: number;
      if (isSunday) {
        rate = 1.5;
      } else if (isNight) {
        rate = 1.25;
      } else {
        rate = 1.0;
      }
      total += hourlyWageCents * rate / 60;
    }
    // Minutes [0, endTime) are on next day
    // Special case: if startTime === endTime, endTime could be 0 — but we handle
    // crossesMidnight as endTime <= startTime, so when startTime === endTime,
    // crossesMidnight is true, and endTime minutes on next day = endTime (possibly 0)
    // But per contract startTime === endTime means 1440 minutes total:
    // [startTime, 1440) + [0, endTime) = (1440 - startTime) + endTime
    // When startTime === endTime: (1440 - startTime) + startTime = 1440 ✓
    for (let m = 0; m < endTime; m++) {
      const timeOfDay = m;
      const isNight = timeOfDay >= 1380 || timeOfDay < 360;
      const isSunday = nextDayWeekday === 'Sunday';
      let rate: number;
      if (isSunday) {
        rate = 1.5;
      } else if (isNight) {
        rate = 1.25;
      } else {
        rate = 1.0;
      }
      total += hourlyWageCents * rate / 60;
    }
  }

  return Math.round(total);
}