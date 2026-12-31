// bloom-deps:
import { Employee, Shift, Assignment, RuleViolation, Weekday, WEEKDAY_ORDER } from '../types';
import { getShiftDurationHours } from '../utils/getShiftDurationHours';
import { doShiftsOverlap } from '../utils/doShiftsOverlap';
import { getAbsoluteShiftTimes } from '../utils/getAbsoluteShiftTimes';

export function validateAssignment(
  employee: Employee,
  targetShift: Shift,
  allShifts: Shift[],
  existingAssignments: Assignment[],
  allEmployees: Employee[]
): RuleViolation[] {
  if (employee == null || targetShift == null) {
    return [];
  }

  const violations: RuleViolation[] = [];

  // Rule 1: Role mismatch
  if (employee.role !== targetShift.role) {
    violations.push({ rule: 'role_mismatch', message: 'Employee role does not match shift role' });
  }

  // Rule 2: Unavailable
  if (employee.unavailableDays.includes(targetShift.weekday)) {
    violations.push({ rule: 'unavailable', message: `Employee is not available on ${targetShift.weekday}` });
  }

  // Find all shifts currently assigned to this employee
  const employeeAssignments = existingAssignments.filter(a => a.employeeId === employee.id);
  const assignedShifts: Shift[] = [];
  for (const assignment of employeeAssignments) {
    const shift = allShifts.find(s => s.id === assignment.shiftId);
    if (shift !== undefined) {
      assignedShifts.push(shift);
    }
  }

  // Rule 3: Overlap
  let hasOverlap = false;
  const overlappingShiftIds = new Set<string>();
  for (const assignedShift of assignedShifts) {
    if (doShiftsOverlap(assignedShift, targetShift)) {
      overlappingShiftIds.add(assignedShift.id);
      hasOverlap = true;
    }
  }
  if (hasOverlap) {
    violations.push({ rule: 'overlap', message: 'Shift overlaps with another assigned shift' });
  }

  // Rule 4: Rest period
  const targetTimes = getAbsoluteShiftTimes(targetShift);
  let hasRestViolation = false;
  for (const assignedShift of assignedShifts) {
    // Skip rest period check for shifts that overlap (handled by overlap rule)
    if (overlappingShiftIds.has(assignedShift.id)) {
      continue;
    }
    const assignedTimes = getAbsoluteShiftTimes(assignedShift);
    const gap1 = targetTimes.absStart - assignedTimes.absEnd;
    const gap2 = assignedTimes.absStart - targetTimes.absEnd;
    if ((gap1 >= 0 && gap1 < 11) || (gap2 >= 0 && gap2 < 11)) {
      hasRestViolation = true;
    }
  }
  if (hasRestViolation) {
    violations.push({ rule: 'rest_period', message: 'Less than 11 hours of rest between shifts' });
  }

  // Rule 5: Max hours
  let totalHours = getShiftDurationHours(targetShift.startTime, targetShift.endTime);
  for (const assignedShift of assignedShifts) {
    totalHours += getShiftDurationHours(assignedShift.startTime, assignedShift.endTime);
  }
  if (totalHours > employee.maxHoursPerWeek) {
    violations.push({ rule: 'max_hours', message: 'Weekly maximum hours would be exceeded' });
  }

  // Rule 6: Max days
  const uniqueWeekdays = new Set<Weekday>();
  for (const assignedShift of assignedShifts) {
    uniqueWeekdays.add(assignedShift.weekday);
  }
  uniqueWeekdays.add(targetShift.weekday);
  if (uniqueWeekdays.size > 6) {
    violations.push({ rule: 'max_days', message: 'Employee would work more than 6 days in the week' });
  }

  return violations;
}