// bloom-deps:
import { Employee, Shift, Assignment } from '../types';
import { validateAssignment } from '../validation/validateAssignment';
import { getShiftDurationHours } from '../utils/getShiftDurationHours';

export function getSuggestions(
  targetShift: Shift,
  employees: Employee[],
  allShifts: Shift[],
  assignments: Assignment[]
): Employee[] {
  if (targetShift == null) return [];
  if (!employees || employees.length === 0) return [];
  if (!assignments || !allShifts) return [];

  const assignedCount = assignments.filter(a => a.shiftId === targetShift.id).length;
  if (assignedCount >= targetShift.requiredCount) return [];

  const eligible: Employee[] = [];

  for (const employee of employees) {
    const violations = validateAssignment(employee, targetShift, allShifts, assignments, employees);
    if (violations.length === 0) {
      eligible.push(employee);
    }
  }

  const getPlannedHours = (employee: Employee): number => {
    const employeeAssignments = assignments.filter(a => a.employeeId === employee.id);
    let total = 0;
    for (const assignment of employeeAssignments) {
      const shift = allShifts.find(s => s.id === assignment.shiftId);
      if (shift) {
        total += getShiftDurationHours(shift.startTime, shift.endTime);
      }
    }
    return total;
  };

  eligible.sort((a, b) => {
    const hoursA = getPlannedHours(a);
    const hoursB = getPlannedHours(b);
    if (hoursA !== hoursB) return hoursA - hoursB;
    return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
  });

  return eligible;
}