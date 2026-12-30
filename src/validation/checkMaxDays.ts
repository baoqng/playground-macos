// bloom-deps:
import { Employee, Shift, ValidationError } from '../types';

export function checkMaxDays(employee: Employee, newShift: Shift, existingShifts: Shift[]): ValidationError | null {
  const weekdaySet = new Set<string>();

  for (const shift of existingShifts) {
    weekdaySet.add(shift.weekday);
  }

  weekdaySet.add(newShift.weekday);

  if (weekdaySet.size > 6) {
    return {
      rule: 'max_days',
      message: 'Would exceed 6 working days per week'
    };
  }

  return null;
}