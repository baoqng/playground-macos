// bloom-deps:
import { Assignment, Shift } from '../types';

export function getEmployeeShifts(employeeId: string, assignments: Assignment[], shifts: Shift[]): Shift[] {
  const shiftMap = new Map<string, Shift>();
  for (const shift of shifts) {
    shiftMap.set(shift.id, shift);
  }

  const result: Shift[] = [];
  const seenShiftIds = new Set<string>();

  for (const assignment of assignments) {
    if (assignment.employeeId === employeeId) {
      const shift = shiftMap.get(assignment.shiftId);
      if (shift !== undefined && !seenShiftIds.has(assignment.shiftId)) {
        seenShiftIds.add(assignment.shiftId);
        result.push(shift);
      }
    }
  }

  return result;
}