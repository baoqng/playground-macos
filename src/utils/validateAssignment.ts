// bloom-deps:
import type { Employee, Shift, Assignment, ValidationFailure } from '../types';
import { getShiftDurationHours, getAbsoluteMinuteRange } from './shiftTime';

export function validateAssignment(
  employee: Employee,
  shift: Shift,
  allShifts: Shift[],
  existingAssignments: Assignment[],
  allEmployees: Employee[]
): ValidationFailure[] {
  if (employee == null || shift == null) {
    return [];
  }

  const failures: ValidationFailure[] = [];

  const assignments: Assignment[] = existingAssignments == null ? [] : existingAssignments;

  // Find all shifts currently assigned to this employee
  const employeeAssignments = assignments.filter(a => a.employeeId === employee.id);
  const assignedShifts: Shift[] = employeeAssignments
    .map(a => allShifts.find(s => s.id === a.shiftId))
    .filter((s): s is Shift => s !== undefined);

  // Rule 1: ROLE_MISMATCH
  if (employee.role !== shift.roleNeeded) {
    failures.push({ rule: 'ROLE_MISMATCH', message: 'Employee role does not match shift requirement' });
  }

  // Rule 2: NOT_AVAILABLE
  if (employee.unavailableDays.includes(shift.weekday)) {
    failures.push({ rule: 'NOT_AVAILABLE', message: `Employee is not available on ${shift.weekday}` });
  }

  // Rule 3: OVERLAP
  const newRange = getAbsoluteMinuteRange(shift.weekday, shift.startTime, shift.endTime);
  let hasOverlap = false;
  for (const existingShift of assignedShifts) {
    const existingRange = getAbsoluteMinuteRange(existingShift.weekday, existingShift.startTime, existingShift.endTime);
    const s1 = existingRange.startMin;
    const e1 = existingRange.endMin;
    const s2 = newRange.startMin;
    const e2 = newRange.endMin;
    if (s1 < e2 && s2 < e1) {
      hasOverlap = true;
      break;
    }
  }
  if (hasOverlap) {
    failures.push({ rule: 'OVERLAP', message: 'Shift overlaps with an existing shift' });
  }

  // Rule 4: REST_TIME
  const N_s = newRange.startMin;
  const N_e = newRange.endMin;
  let hasRestViolation = false;
  for (const existingShift of assignedShifts) {
    const existingRange = getAbsoluteMinuteRange(existingShift.weekday, existingShift.startTime, existingShift.endTime);
    const E_s = existingRange.startMin;
    const E_e = existingRange.endMin;
    const gap1 = N_s - E_e;
    const gap2 = E_s - N_e;
    if ((gap1 >= 0 && gap1 < 660) || (gap2 >= 0 && gap2 < 660)) {
      hasRestViolation = true;
      break;
    }
  }
  if (hasRestViolation) {
    failures.push({ rule: 'REST_TIME', message: 'Less than 11 hours rest between shifts' });
  }

  // Rule 5: MAX_HOURS
  const existingHours = assignedShifts.reduce((sum, s) => {
    return sum + getShiftDurationHours(s.startTime, s.endTime);
  }, 0);
  const newHours = getShiftDurationHours(shift.startTime, shift.endTime);
  if (existingHours + newHours > employee.maxHoursPerWeek) {
    failures.push({ rule: 'MAX_HOURS', message: 'Exceeds maximum weekly hours' });
  }

  // Rule 6: MAX_DAYS
  const existingWeekdays = new Set(assignedShifts.map(s => s.weekday));
  if (!existingWeekdays.has(shift.weekday)) {
    if (existingWeekdays.size + 1 > 6) {
      failures.push({ rule: 'MAX_DAYS', message: 'Employee would work more than 6 days' });
    }
  }

  return failures;
}