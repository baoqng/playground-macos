// bloom-deps:
import { Shift, AppState, Employee } from '../types';
import { validateAssignment } from '../validation/validateAssignment';
import { getEmployeeShifts } from '../utils/getEmployeeShifts';
import { computeEmployeeTotalHours } from '../utils/computeEmployeeTotalHours';

export function suggestEmployees(shift: Shift, state: AppState): Employee[] {
  const eligible: { employee: Employee; totalHours: number }[] = [];

  for (const employee of state.employees) {
    const existingShifts = getEmployeeShifts(employee.id, state.assignments, state.shifts);
    const errors = validateAssignment(employee, shift, existingShifts);
    if (errors.length === 0) {
      const totalHours = computeEmployeeTotalHours(existingShifts);
      eligible.push({ employee, totalHours });
    }
  }

  eligible.sort((a, b) => {
    if (a.totalHours !== b.totalHours) {
      return a.totalHours - b.totalHours;
    }
    if (a.employee.name < b.employee.name) return -1;
    if (a.employee.name > b.employee.name) return 1;
    return 0;
  });

  return eligible.map(({ employee }) => employee);
}