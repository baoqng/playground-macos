// bloom-deps:
import type { Weekday } from '../types';
import { WEEKDAY_ORDER } from '../types';

function parseTime(time: string): { hours: number; minutes: number } {
  const FORMAT_REGEX = /^\d{2}:\d{2}$/;
  if (!FORMAT_REGEX.test(time)) {
    throw new Error(`Invalid time format: "${time}". Expected HH:MM.`);
  }
  const hours = parseInt(time.slice(0, 2), 10);
  const minutes = parseInt(time.slice(3, 5), 10);
  if (hours > 23) {
    throw new Error(`Invalid hours value: ${hours}. Hours must be in [0, 23].`);
  }
  if (minutes > 59) {
    throw new Error(`Invalid minutes value: ${minutes}. Minutes must be in [0, 59].`);
  }
  return { hours, minutes };
}

export function getShiftDurationHours(startTime: string, endTime: string): number {
  const start = parseTime(startTime);
  const end = parseTime(endTime);

  const startTotalMinutes = start.hours * 60 + start.minutes;
  const endTotalMinutes = end.hours * 60 + end.minutes;

  let durationMinutes: number;
  if (endTotalMinutes > startTotalMinutes) {
    durationMinutes = endTotalMinutes - startTotalMinutes;
  } else {
    durationMinutes = 24 * 60 - startTotalMinutes + endTotalMinutes;
  }

  const durationHours = durationMinutes / 60;
  return parseFloat(durationHours.toFixed(2));
}

export function getAbsoluteMinuteRange(
  weekday: Weekday,
  startTime: string,
  endTime: string
): { startMin: number; endMin: number } {
  const dayIndex = WEEKDAY_ORDER.indexOf(weekday);
  if (dayIndex === -1) {
    throw new Error(`Invalid weekday: "${weekday}". Must be one of ${WEEKDAY_ORDER.join(', ')}.`);
  }

  const start = parseTime(startTime);
  const end = parseTime(endTime);

  const startTotalMinutes = start.hours * 60 + start.minutes;
  const endTotalMinutes = end.hours * 60 + end.minutes;

  const startMin = dayIndex * 1440 + startTotalMinutes;

  let endMin: number;
  if (endTotalMinutes > startTotalMinutes) {
    endMin = dayIndex * 1440 + endTotalMinutes;
  } else {
    endMin = (dayIndex + 1) * 1440 + endTotalMinutes;
  }

  return { startMin, endMin };
}