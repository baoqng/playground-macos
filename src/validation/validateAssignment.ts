// bloom-deps:
import { Employee, Shift, Assignment, RuleViolation, WEEKDAY_ORDER } from '../types';
import { getShiftDurationMinutes } from '../utils/getShiftDurationMinutes';
import { getWorkedWeekdays } from '../utils/getWorkedWeekdays';
import { getTotalPlannedMinutes } from '../utils/getTotalPlannedMinutes';
import { checkOverlap } from '../utils/checkOverlap';
import { checkRestPeriod } from '../utils/checkRestPeriod';

export function validateAssignment(
  employee: Employee,
  shift: Shift,
  assignments: Assignment[],
  shifts: Shift[]
): RuleViolation[] {
  const violations: RuleViolation[] = [];

  // 1. Role mismatch
  if (employee.role !== shift.role) {
    violations.push({
      rule: 'role_mismatch',
      message: `Role mismatch: employee is ${employee.role}, shift requires ${shift.role}`,
    });
  }

  // 2. Unavailable
  if (employee.unavailableDays.includes(shift.weekday)) {
    violations.push({
      rule: 'unavailable',
      message: `Employee is unavailable on ${shift.weekday}`,
    });
  }

  const crossesMidnight = shift.endTime <= shift.startTime;
  if (crossesMidnight) {
    const nextWeekdayIndex = (WEEKDAY_ORDER.indexOf(shift.weekday) + 1) % 7;
    const nextWeekday = WEEKDAY_ORDER[nextWeekdayIndex];
    if (employee.unavailableDays.includes(nextWeekday)) {
      violations.push({
        rule: 'unavailable',
        message: `Employee is unavailable on ${nextWeekday}`,
      });
    }
  }

  // 3. Overlap and 4. Rest period
  const employeeAssignments = assignments.filter(a => a.employeeId === employee.id);

  for (const assignment of employeeAssignments) {
    const assignedShift = shifts.find(s => s.id === assignment.shiftId);
    if (!assignedShift) continue;

    const overlaps = checkOverlap(assignedShift, shift);
    if (overlaps) {
      violations.push({
        rule: 'overlap',
        message: 'Shift overlaps with another assigned shift',
      });
    } else {
      const restOk = checkRestPeriod(assignedShift, shift);
      if (!restOk) {
        violations.push({
          rule: 'rest_period',
          message: 'Less than 11 hours rest between shifts',
        });
      }
    }
  }

  // 5. Max hours
  const totalPlanned = getTotalPlannedMinutes(employee.id, assignments, shifts);
  const newShiftDuration = getShiftDurationMinutes(shift);
  if (totalPlanned + newShiftDuration > employee.maxHoursPerWeek * 60) {
    violations.push({
      rule: 'max_hours',
      message: 'Weekly maximum hours would be exceeded',
    });
  }

  // 6. Max days
  const workedWeekdays = getWorkedWeekdays(employee.id, assignments, shifts);
  workedWeekdays.add(shift.weekday);
  if (crossesMidnight) {
    const nextWeekdayIndex = (WEEKDAY_ORDER.indexOf(shift.weekday) + 1) % 7;
    const nextWeekday = WEEKDAY_ORDER[nextWeekdayIndex];
    workedWeekdays.add(nextWeekday);
  }
  if (workedWeekdays.size > 6) {
    violations.push({
      rule: 'max_days',
      message: 'Employee would work more than 6 days',
    });
  }

  return violations;
}