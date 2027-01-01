// bloom-deps:
import { Assignment, Shift } from '../types';
import { computeShiftDurationHours } from './computeShiftDuration';

export function getEmployeeWeeklyHours(
  employeeId: string,
  assignments: Assignment[],
  shifts: Shift[]
): number {
  const shiftMap = new Map<string, Shift>();
  for (const shift of shifts) {
    shiftMap.set(shift.id, shift);
  }

  let total = 0;
  for (const assignment of assignments) {
    if (assignment.employeeId !== employeeId) {
      continue;
    }
    const shift = shiftMap.get(assignment.shiftId);
    if (!shift) {
      continue;
    }
    total += computeShiftDurationHours(shift.startTime, shift.endTime);
  }

  return total;
}