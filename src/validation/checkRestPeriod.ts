// bloom-deps:
import { Employee, Shift, ValidationError, WEEKDAYS } from '../types';

export function checkRestPeriod(
  employee: Employee,
  newShift: Shift,
  existingShifts: Shift[]
): ValidationError | null {
  const getAbsolutePositions = (shift: Shift): { absoluteStart: number; absoluteEnd: number } => {
    const dayIndex = WEEKDAYS.indexOf(shift.weekday);
    const absoluteStart = dayIndex * 24 + shift.startTime;
    const absoluteEnd =
      shift.endTime > shift.startTime
        ? dayIndex * 24 + shift.endTime
        : dayIndex * 24 + 24 + shift.endTime;
    return { absoluteStart, absoluteEnd };
  };

  const { absoluteStart: newAbsoluteStart, absoluteEnd: newAbsoluteEnd } =
    getAbsolutePositions(newShift);

  for (const existingShift of existingShifts) {
    const { absoluteStart: existingAbsoluteStart, absoluteEnd: existingAbsoluteEnd } =
      getAbsolutePositions(existingShift);

    const gap1 = newAbsoluteStart - existingAbsoluteEnd;
    const gap2 = existingAbsoluteStart - newAbsoluteEnd;
    const gap3 = newAbsoluteStart + 168 - existingAbsoluteEnd;
    const gap4 = existingAbsoluteStart + 168 - newAbsoluteEnd;

    const candidates: number[] = [];

    if (gap1 >= 0) {
      candidates.push(gap1);
    } else if (gap3 >= 0) {
      candidates.push(gap3);
    }

    if (gap2 >= 0) {
      candidates.push(gap2);
    } else if (gap4 >= 0) {
      candidates.push(gap4);
    }

    if (candidates.length === 0) {
      continue;
    }

    const effectiveGap = Math.min(...candidates);

    if (effectiveGap < 11) {
      return {
        rule: 'rest_period',
        message: 'Less than 11 hours of rest between shifts',
      };
    }
  }

  return null;
}