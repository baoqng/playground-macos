// bloom-deps:
import { Shift, ValidationError } from '../types';

export function checkMaxDays(newShift: Shift, existingShifts: Shift[]): ValidationError | null {
  const uniqueWeekdays = new Set(existingShifts.map(shift => shift.weekday));

  if (uniqueWeekdays.has(newShift.weekday)) {
    return null;
  }

  if (uniqueWeekdays.size >= 6) {
    return {
      rule: 'MAX_DAYS',
      message: 'Employee would work more than 6 days in the week'
    };
  }

  return null;
}