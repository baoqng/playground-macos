// bloom-deps:
import { Employee, Shift, Assignment } from '../types';
import { calculatePay } from './calculatePay';

export function getEmployeeTotalPay(
  employee: Employee,
  shifts: Shift[],
  assignments: Assignment[]
): number {
  let total = 0;

  for (const assignment of assignments) {
    if (assignment.employeeId !== employee.id) {
      continue;
    }

    const shift = shifts.find(s => s.id === assignment.shiftId);

    if (shift === undefined) {
      continue;
    }

    total += calculatePay(shift, employee.hourlyWage);
  }

  return total;
}