// bloom-deps:
import { Employee, Shift, Assignment } from '../types';
import { validateAssignment } from '../validation/validateAssignment';
import { getEmployeeTotalHours } from '../utils/getEmployeeTotalHours';

export function getSuggestions(
  shift: Shift,
  employees: Employee[],
  allShifts: Shift[],
  assignments: Assignment[]
): Employee[] {
  const assignedCount = assignments.filter(a => a.shiftId === shift.id).length;
  if (assignedCount >= shift.peopleNeeded) {
    return [];
  }

  const eligible = employees.filter(employee => {
    const errors = validateAssignment(employee, shift, allShifts, assignments);
    return errors.length === 0;
  });

  eligible.sort((a, b) => {
    const hoursA = getEmployeeTotalHours(a.id, allShifts, assignments);
    const hoursB = getEmployeeTotalHours(b.id, allShifts, assignments);
    if (hoursA !== hoursB) {
      return hoursA - hoursB;
    }
    if (a.name < b.name) return -1;
    if (a.name > b.name) return 1;
    return 0;
  });

  return eligible;
}