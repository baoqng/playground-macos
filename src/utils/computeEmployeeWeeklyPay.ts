// bloom-deps:
import { AppState } from '../types';
import { computePay } from './computePay';

export function computeEmployeeWeeklyPay(employeeId: string, state: AppState): number {
  const employee = state.employees.find(e => e.id === employeeId);
  if (!employee) {
    return 0;
  }

  const employeeAssignments = state.assignments.filter(a => a.employeeId === employeeId);

  let total = 0;
  for (const assignment of employeeAssignments) {
    const shift = state.shifts.find(s => s.id === assignment.shiftId);
    if (!shift) {
      continue;
    }
    total += computePay(shift, employee.hourlyWage);
  }

  return total;
}