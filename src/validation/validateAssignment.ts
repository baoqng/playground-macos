// bloom-deps:
import { Employee, Shift, Assignment, ValidationError } from '../types';
import { checkRoleMatch } from './checkRoleMatch';
import { checkAvailability } from './checkAvailability';
import { checkOverlap } from './checkOverlap';
import { checkRestPeriod } from './checkRestPeriod';
import { checkMaxHours } from './checkMaxHours';
import { checkMaxDays } from './checkMaxDays';

export function validateAssignment(
  employee: Employee,
  shift: Shift,
  allShifts: Shift[],
  allAssignments: Assignment[]
): ValidationError[] {
  const existingShifts: Shift[] = allAssignments
    .filter((assignment) => assignment.employeeId === employee.id)
    .map((assignment) => allShifts.find((s) => s.id === assignment.shiftId))
    .filter((s): s is Shift => s !== undefined);

  const results: Array<ValidationError | null> = [
    checkRoleMatch(employee, shift),
    checkAvailability(employee, shift),
    checkOverlap(employee, shift, existingShifts),
    checkRestPeriod(employee, shift, existingShifts),
    checkMaxHours(employee, shift, existingShifts),
    checkMaxDays(employee, shift, existingShifts),
  ];

  return results.filter((result): result is ValidationError => result !== null);
}