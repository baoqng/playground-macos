// bloom-deps:
import { Assignment, Shift, Weekday, WEEKDAY_ORDER } from '../types';

export function getWorkedWeekdays(
  employeeId: string,
  assignments: Assignment[],
  shifts: Shift[]
): Set<Weekday> {
  const result = new Set<Weekday>();

  const shiftMap = new Map<string, Shift>();
  for (const shift of shifts) {
    shiftMap.set(shift.id, shift);
  }

  for (const assignment of assignments) {
    if (assignment.employeeId !== employeeId) continue;

    const shift = shiftMap.get(assignment.shiftId);
    if (!shift) continue;

    result.add(shift.weekday);

    if (shift.endTime <= shift.startTime) {
      const currentIndex = WEEKDAY_ORDER.indexOf(shift.weekday);
      const nextWeekday = WEEKDAY_ORDER[(currentIndex + 1) % 7];
      result.add(nextWeekday);
    }
  }

  return result;
}