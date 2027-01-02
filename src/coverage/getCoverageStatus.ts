// bloom-deps:
import { AppState, Shift } from '../types';

export interface CoverageItem {
  shift: Shift;
  assignedCount: number;
  needed: number;
  underCovered: boolean;
}

export function getCoverageStatus(state: AppState): CoverageItem[] {
  return state.shifts.map((shift) => {
    const assignedCount = state.assignments.filter(
      (a) => a.shiftId === shift.id
    ).length;
    const needed = shift.peopleNeeded;
    const underCovered = assignedCount < needed;
    return { shift, assignedCount, needed, underCovered };
  });
}