// bloom-deps:
import { Employee, Shift, ValidationError } from '../types';
import { checkRoleMatch } from './checkRoleMatch';
import { checkAvailability } from './checkAvailability';
import { checkShiftOverlap } from './checkShiftOverlap';
import { checkRestPeriod } from './checkRestPeriod';
import { checkMaxHours } from './checkMaxHours';
import { checkMaxDays } from './checkMaxDays';

export function validateAssignment(
  employee: Employee,
  shift: Shift,
  existingShifts: Shift[]
): ValidationError[] {
  const errors: ValidationError[] = [];

  const roleMatchError = checkRoleMatch(employee, shift);
  if (roleMatchError !== null) {
    errors.push(roleMatchError);
  }

  const availabilityError = checkAvailability(employee, shift);
  if (availabilityError !== null) {
    errors.push(availabilityError);
  }

  const shiftOverlapError = checkShiftOverlap(shift, existingShifts);
  if (shiftOverlapError !== null) {
    errors.push(shiftOverlapError);
  }

  const restPeriodError = checkRestPeriod(shift, existingShifts);
  if (restPeriodError !== null) {
    errors.push(restPeriodError);
  }

  const maxHoursError = checkMaxHours(employee, shift, existingShifts);
  if (maxHoursError !== null) {
    errors.push(maxHoursError);
  }

  const maxDaysError = checkMaxDays(shift, existingShifts);
  if (maxDaysError !== null) {
    errors.push(maxDaysError);
  }

  return errors;
}