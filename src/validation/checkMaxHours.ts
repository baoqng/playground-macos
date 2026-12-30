// bloom-deps:
import { Employee, Shift, ValidationError } from '../types';
import { getShiftDuration } from '../utils/getShiftDuration';

export function checkMaxHours(
  employee: Employee,
  newShift: Shift,
  existingShifts: Shift[]
): ValidationError | null {
  const existingTotal = existingShifts.reduce(
    (sum, shift) => sum + getShiftDuration(shift.startTime, shift.endTime),
    0
  );
  const newShiftDuration = getShiftDuration(newShift.startTime, newShift.endTime);
  const total = existingTotal + newShiftDuration;

  if (total > employee.maxHoursPerWeek) {
    return {
      rule: 'max_hours',
      message: `Would exceed maximum hours (${employee.maxHoursPerWeek})`
    };
  }

  return null;
}