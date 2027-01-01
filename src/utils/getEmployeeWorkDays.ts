// bloom-deps:
import { Assignment, Shift, Weekday, WEEKDAYS } from '../types';

export function getEmployeeWorkDays(
  employeeId: string,
  assignments: Assignment[],
  shifts: Shift[]
): Weekday[] {
  const shiftMap = new Map<string, Shift>();
  for (const shift of shifts) {
    shiftMap.set(shift.id, shift);
  }

  const weekdaySet = new Set<Weekday>();

  for (const assignment of assignments) {
    if (assignment.employeeId !== employeeId) {
      continue;
    }

    const shift = shiftMap.get(assignment.shiftId);
    if (!shift) {
      continue;
    }

    weekdaySet.add(shift.weekday);

    if (shift.endTime <= shift.startTime) {
      const currentIndex = WEEKDAYS.indexOf(shift.weekday);
      const nextWeekday = WEEKDAYS[(currentIndex + 1) % 7];
      weekdaySet.add(nextWeekday);
    }
  }

  return Array.from(weekdaySet);
}