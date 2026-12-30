// bloom-deps:
import { Shift, Assignment } from '../types';
import { getShiftDuration } from './getShiftDuration';

export function getEmployeeTotalHours(employeeId: string, shifts: Shift[], assignments: Assignment[]): number {
  const employeeAssignments = assignments.filter(a => a.employeeId === employeeId);
  let total = 0;
  for (const assignment of employeeAssignments) {
    const shift = shifts.find(s => s.id === assignment.shiftId);
    if (shift !== undefined) {
      total += getShiftDuration(shift.startTime, shift.endTime);
    }
  }
  return total;
}