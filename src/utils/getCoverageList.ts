// bloom-deps:
import { Shift, Assignment } from '../types';

export interface CoverageEntry {
  shift: Shift;
  assigned: number;
  needed: number;
  underStaffed: boolean;
}

export function getCoverageList(shifts: Shift[], assignments: Assignment[]): CoverageEntry[] {
  return shifts.map((shift) => {
    const assigned = assignments.filter((a) => a.shiftId === shift.id).length;
    const needed = shift.peopleNeeded;
    const underStaffed = assigned < needed;
    return { shift, assigned, needed, underStaffed };
  });
}