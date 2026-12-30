// bloom-deps:
import { Shift, Employee, Assignment } from '../types';
import { validateAssignment } from '../validation/validateAssignment';
import { getTotalPlannedMinutes } from '../utils/getTotalPlannedMinutes';

export function getSuggestions(
  shift: Shift,
  employees: Employee[],
  assignments: Assignment[],
  shifts: Shift[]
): Employee[] {
  const eligible = employees.filter((employee) => {
    const alreadyAssigned = assignments.some(
      (a) => a.employeeId === employee.id && a.shiftId === shift.id
    );
    if (alreadyAssigned) {
      return false;
    }
    const violations = validateAssignment(employee, shift, assignments, shifts);
    return violations.length === 0;
  });

  const result = [...eligible];

  result.sort((a, b) => {
    const minutesA = getTotalPlannedMinutes(a.id, assignments, shifts);
    const minutesB = getTotalPlannedMinutes(b.id, assignments, shifts);
    if (minutesA !== minutesB) {
      return minutesA - minutesB;
    }
    if (a.name < b.name) return -1;
    if (a.name > b.name) return 1;
    return 0;
  });

  return result;
}