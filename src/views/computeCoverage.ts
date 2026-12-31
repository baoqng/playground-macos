// bloom-deps:
import { Shift, Assignment, Weekday, WEEKDAY_ORDER } from '../types';

export interface CoverageItem {
  shiftId: string;
  weekday: Weekday;
  startTime: number;
  endTime: number;
  role: string;
  requiredCount: number;
  assignedCount: number;
  isCovered: boolean;
}

export function computeCoverage(shifts: Shift[], assignments: Assignment[]): CoverageItem[] {
  const countMap = new Map<string, number>();
  for (const assignment of assignments) {
    countMap.set(assignment.shiftId, (countMap.get(assignment.shiftId) ?? 0) + 1);
  }

  const items: CoverageItem[] = shifts.map((shift) => {
    const assignedCount = countMap.get(shift.id) ?? 0;
    const isCovered = assignedCount >= shift.requiredCount;
    return {
      shiftId: shift.id,
      weekday: shift.weekday,
      startTime: shift.startTime,
      endTime: shift.endTime,
      role: shift.role,
      requiredCount: shift.requiredCount,
      assignedCount,
      isCovered,
    };
  });

  items.sort((a, b) => {
    const weekdayDiff = WEEKDAY_ORDER.indexOf(a.weekday) - WEEKDAY_ORDER.indexOf(b.weekday);
    if (weekdayDiff !== 0) return weekdayDiff;
    const startTimeDiff = a.startTime - b.startTime;
    if (startTimeDiff !== 0) return startTimeDiff;
    return a.shiftId < b.shiftId ? -1 : a.shiftId > b.shiftId ? 1 : 0;
  });

  return items;
}