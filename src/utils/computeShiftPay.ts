// bloom-deps:
import type { Weekday } from '../types';
import { WEEKDAY_ORDER } from '../types';

function parseTime(time: string): { h: number; m: number } {
  const match = /^(\d{2}):(\d{2})$/.exec(time);
  if (!match) {
    throw new Error(`Invalid time format: "${time}". Expected HH:MM.`);
  }
  const h = parseInt(match[1], 10);
  const m = parseInt(match[2], 10);
  if (h > 23) {
    throw new Error(`Invalid hour ${h} in time "${time}". Hours must be in [0, 23].`);
  }
  if (m > 59) {
    throw new Error(`Invalid minute ${m} in time "${time}". Minutes must be in [0, 59].`);
  }
  return { h, m };
}

export function computeShiftPay(
  weekday: Weekday,
  startTime: string,
  endTime: string,
  hourlyWage: number
): number {
  // Validate times (throws if invalid)
  const start = parseTime(startTime);
  const end = parseTime(endTime);

  // Validate hourlyWage
  if (hourlyWage < 0) {
    throw new Error(`hourlyWage must be >= 0, got ${hourlyWage}.`);
  }

  // Early return for zero-duration shift
  if (startTime === endTime) {
    return 0;
  }

  const dayIndex = WEEKDAY_ORDER.indexOf(weekday);

  const shiftStartMin = dayIndex * 1440 + start.h * 60 + start.m;

  // Midnight-crossing detection: if endTime > startTime numerically, same day; else next day
  const endTimeNum = end.h * 60 + end.m;
  const startTimeNum = start.h * 60 + start.m;

  let shiftEndMin: number;
  if (endTimeNum > startTimeNum) {
    // Same calendar day
    shiftEndMin = dayIndex * 1440 + end.h * 60 + end.m;
  } else {
    // Crosses midnight
    shiftEndMin = (dayIndex + 1) * 1440 + end.h * 60 + end.m;
  }

  // Define boundaries for the shift day and next day
  // Night is [23:00, 06:00) — so boundaries at 06:00 and 23:00 on each relevant day
  const boundaries: number[] = [];

  // We need to consider boundaries on the shift day and the next day
  // For each potentially relevant day, add 06:00 and 23:00 boundaries
  const startDayIndex = Math.floor(shiftStartMin / 1440);
  const endDayIndex = Math.floor((shiftEndMin - 1) / 1440); // inclusive end day

  for (let d = startDayIndex; d <= endDayIndex + 1; d++) {
    const sixAm = d * 1440 + 6 * 60;
    const elevenPm = d * 1440 + 23 * 60;
    if (sixAm > shiftStartMin && sixAm < shiftEndMin) {
      boundaries.push(sixAm);
    }
    if (elevenPm > shiftStartMin && elevenPm < shiftEndMin) {
      boundaries.push(elevenPm);
    }
    // Also add midnight boundaries for Sunday detection
    const midnight = d * 1440;
    if (midnight > shiftStartMin && midnight < shiftEndMin) {
      boundaries.push(midnight);
    }
  }

  boundaries.sort((a, b) => a - b);

  // Remove duplicates
  const uniqueBoundaries: number[] = [];
  for (const b of boundaries) {
    if (uniqueBoundaries.length === 0 || uniqueBoundaries[uniqueBoundaries.length - 1] !== b) {
      uniqueBoundaries.push(b);
    }
  }

  // Build segments
  const segmentPoints = [shiftStartMin, ...uniqueBoundaries, shiftEndMin];

  let totalPay = 0;

  for (let i = 0; i < segmentPoints.length - 1; i++) {
    const segStart = segmentPoints[i];
    const segEnd = segmentPoints[i + 1];
    const duration = segEnd - segStart; // in minutes

    if (duration <= 0) continue;

    // Determine calendar day for this segment
    const calendarDayIndex = Math.floor(segStart / 1440);

    // Is it Sunday? (dayIndex for Sunday is 6)
    const isSunday = calendarDayIndex === 6;

    // Is it night? Based solely on segStart % 1440
    const minuteOfDay = segStart % 1440;
    const isNight = minuteOfDay >= 23 * 60 || minuteOfDay < 6 * 60;

    // Determine multiplier
    let multiplier: number;
    if (isSunday) {
      multiplier = 1.50;
    } else if (isNight) {
      multiplier = 1.25;
    } else {
      multiplier = 1.0;
    }

    // Compute pay for segment
    const segmentPay = duration * hourlyWage * multiplier / 60;
    totalPay += segmentPay;
  }

  return totalPay;
}