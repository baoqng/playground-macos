// bloom-deps:
import { AppState, Shift } from '../types';

export function getCoverageList(
  state: AppState
): Array<{ shift: Shift; assigned: number; required: number; understaffed: boolean }> {
  if (!state.shifts || state.shifts.length === 0) {
    return [];
  }

  return state.shifts.map((shift) => {
    const assigned = state.assignments.filter(
      (assignment) => assignment.shiftId === shift.id
    ).length;
    const required = shift.requiredCount;
    const understaffed = assigned < required;
    return { shift, assigned, required, understaffed };
  });
}