// bloom-deps:
import { AppState, RuleViolation, Weekday } from '../types';
import { WEEKDAYS } from '../types';
import { checkShiftOverlap } from './checkShiftOverlap';
import { checkRestPeriod } from './checkRestPeriod';
import { getEmployeeWeeklyHours } from './getEmployeeWeeklyHours';
import { getEmployeeWorkDays } from './getEmployeeWorkDays';
import { computeShiftDurationHours } from './computeShiftDuration';

export function validateAssignment(
  employeeId: string,
  shiftId: string,
  state: AppState
): RuleViolation[] {
  const employee = state.employees.find(e => e.id === employeeId);
  const shift = state.shifts.find(s => s.id === shiftId);

  if (!employee || !shift) {
    throw new Error('Employee or shift not found');
  }

  const violations: RuleViolation[] = [];

  // Rule 1: ROLE_MISMATCH
  if (employee.role !== shift.role) {
    violations.push('ROLE_MISMATCH');
  }

  // Rule 2: NOT_AVAILABLE
  if (employee.unavailableDays.includes(shift.weekday)) {
    violations.push('NOT_AVAILABLE');
  } else {
    // Check overnight shift: also check next day
    const isOvernight = shift.endTime <= shift.startTime;
    if (isOvernight) {
      const currentDayIndex = WEEKDAYS.indexOf(shift.weekday);
      const nextDay: Weekday = WEEKDAYS[(currentDayIndex + 1) % 7];
      if (employee.unavailableDays.includes(nextDay)) {
        violations.push('NOT_AVAILABLE');
      }
    }
  }

  // Get existing assignments for this employee
  const employeeAssignments = state.assignments.filter(a => a.employeeId === employeeId);
  const assignedShifts = employeeAssignments
    .map(a => state.shifts.find(s => s.id === a.shiftId))
    .filter((s): s is NonNullable<typeof s> => s !== undefined);

  // Rule 3: SHIFT_OVERLAP
  let hasOverlap = false;
  for (const existingShift of assignedShifts) {
    if (checkShiftOverlap(existingShift, shift)) {
      hasOverlap = true;
      break;
    }
  }
  if (hasOverlap) {
    violations.push('SHIFT_OVERLAP');
  }

  // Rule 4: INSUFFICIENT_REST
  let hasInsufficientRest = false;
  for (const existingShift of assignedShifts) {
    if (!checkRestPeriod(existingShift, shift)) {
      hasInsufficientRest = true;
      break;
    }
  }
  if (hasInsufficientRest) {
    violations.push('INSUFFICIENT_REST');
  }

  // Rule 5: MAX_HOURS_EXCEEDED
  const currentHours = getEmployeeWeeklyHours(employeeId, state.assignments, state.shifts);
  const shiftDuration = computeShiftDurationHours(shift.startTime, shift.endTime);
  if (currentHours + shiftDuration > employee.maxHoursPerWeek) {
    violations.push('MAX_HOURS_EXCEEDED');
  }

  // Rule 6: MAX_DAYS_EXCEEDED
  const currentWorkDays = getEmployeeWorkDays(employeeId, state.assignments, state.shifts);
  const workDaySet = new Set<Weekday>(currentWorkDays);
  workDaySet.add(shift.weekday);

  const isOvernightForDays = shift.endTime <= shift.startTime;
  if (isOvernightForDays) {
    const currentDayIndex = WEEKDAYS.indexOf(shift.weekday);
    const nextDay: Weekday = WEEKDAYS[(currentDayIndex + 1) % 7];
    workDaySet.add(nextDay);
  }

  if (workDaySet.size > 6) {
    violations.push('MAX_DAYS_EXCEEDED');
  }

  return violations;
}