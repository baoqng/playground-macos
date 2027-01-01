// bloom-deps:
import { AppState, Employee } from '../types';
import { validateAssignment } from './validateAssignment';
import { getEmployeeWeeklyHours } from './getEmployeeWeeklyHours';

export function getSuggestions(shiftId: string, state: AppState): Employee[] {
  const shift = state.shifts.find(s => s.id === shiftId);
  if (!shift) {
    return [];
  }

  const assignedToShift = state.assignments.filter(a => a.shiftId === shiftId);
  if (assignedToShift.length >= shift.requiredCount) {
    return [];
  }

  const alreadyAssignedEmployeeIds = new Set(assignedToShift.map(a => a.employeeId));

  const eligible: Employee[] = [];

  for (const employee of state.employees) {
    if (alreadyAssignedEmployeeIds.has(employee.id)) {
      continue;
    }

    const violations = validateAssignment(employee.id, shiftId, state);
    if (violations.length === 0) {
      eligible.push(employee);
    }
  }

  eligible.sort((a, b) => {
    const hoursA = getEmployeeWeeklyHours(a.id, state.assignments, state.shifts);
    const hoursB = getEmployeeWeeklyHours(b.id, state.assignments, state.shifts);
    if (hoursA !== hoursB) {
      return hoursA - hoursB;
    }
    if (a.name < b.name) return -1;
    if (a.name > b.name) return 1;
    return 0;
  });

  return eligible;
}