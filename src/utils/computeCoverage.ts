// bloom-deps:
import type { Shift, Assignment } from '../types';

export interface CoverageEntry {
  shift: Shift;
  assigned: number;
  needed: number;
  underStaffed: boolean;
}

export function computeCoverage(shifts: Shift[], assignments: Assignment[]): CoverageEntry[] {
  const assignmentCounts = new Map<string, number>();

  const safeAssignments = assignments ?? [];
  for (const assignment of safeAssignments) {
    const current = assignmentCounts.get(assignment.shiftId) ?? 0;
    assignmentCounts.set(assignment.shiftId, current + 1);
  }

  return shifts.map((shift) => {
    const assigned = assignmentCounts.get(shift.id) ?? 0;
    const needed = shift.peopleNeeded;
    const underStaffed = assigned < needed;
    return {
      shift,
      assigned,
      needed,
      underStaffed,
    };
  });
}