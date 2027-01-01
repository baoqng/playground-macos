// bloom-deps:
import type { Shift, Employee, Assignment, SuggestionEntry } from '../types';
import { validateAssignment } from './validateAssignment';
import { getShiftDurationHours } from './shiftTime';

export function getSuggestions(
  shift: Shift | null | undefined,
  employees: Employee[] | null | undefined,
  allShifts: Shift[] | null | undefined,
  assignments: Assignment[] | null | undefined
): SuggestionEntry[] {
  if (shift == null) return [];
  if (employees == null || employees.length === 0) return [];
  if (allShifts == null) return [];

  const effectiveAssignments: Assignment[] = assignments ?? [];

  const results: SuggestionEntry[] = [];

  for (const employee of employees) {
    const failures = validateAssignment(employee, shift, allShifts, effectiveAssignments, employees);
    if (failures.length === 0) {
      const employeeAssignments = effectiveAssignments.filter(a => a.employeeId === employee.id);
      let plannedHours = 0;
      for (const assignment of employeeAssignments) {
        const assignedShift = allShifts.find(s => s.id === assignment.shiftId);
        if (assignedShift) {
          plannedHours += getShiftDurationHours(assignedShift.startTime, assignedShift.endTime);
        }
      }
      results.push({ employee, plannedHours });
    }
  }

  results.sort((a, b) => {
    if (a.plannedHours !== b.plannedHours) {
      return a.plannedHours - b.plannedHours;
    }
    return a.employee.name.localeCompare(b.employee.name);
  });

  return results;
}