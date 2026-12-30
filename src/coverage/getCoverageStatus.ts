// bloom-deps:
import { Shift, Assignment } from '../types';

export interface CoverageItem {
  shift: Shift;
  assignedCount: number;
  requiredCount: number;
  understaffed: boolean;
}

export function getCoverageStatus(shifts: Shift[], assignments: Assignment[]): CoverageItem[] {
  const assignmentCountByShiftId = new Map<string, number>();

  for (const assignment of assignments) {
    const current = assignmentCountByShiftId.get(assignment.shiftId) ?? 0;
    assignmentCountByShiftId.set(assignment.shiftId, current + 1);
  }

  return shifts.map((shift) => {
    const assignedCount = assignmentCountByShiftId.get(shift.id) ?? 0;
    const requiredCount = shift.requiredCount;
    const understaffed = assignedCount < requiredCount;
    return {
      shift,
      assignedCount,
      requiredCount,
      understaffed,
    };
  });
}