// bloom-deps:
import { Employee, Shift, ValidationError } from '../types';
import { computeShiftDurationHours } from '../utils/computeShiftDurationHours';

export function checkMaxHours(
  employee: Employee,
  newShift: Shift,
  existingShifts: Shift[]
): ValidationError | null {
  const totalExisting = existingShifts.reduce(
    (sum, s) => sum + computeShiftDurationHours(s.startTime, s.endTime),
    0
  );
  const newHours = computeShiftDurationHours(newShift.startTime, newShift.endTime);

  if (totalExisting + newHours > employee.maxHoursPerWeek) {
    return {
      rule: 'MAX_HOURS',
      message: `Weekly maximum of ${employee.maxHoursPerWeek} hours would be exceeded`,
    };
  }

  return null;
}