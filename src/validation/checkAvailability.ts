// bloom-deps:
import { Employee, Shift, ValidationError } from '../types';

export function checkAvailability(employee: Employee, shift: Shift): ValidationError | null {
  if (employee.unavailableDays.includes(shift.weekday)) {
    return {
      rule: 'UNAVAILABLE_DAY',
      message: `Employee is not available on ${shift.weekday}`,
    };
  }
  return null;
}