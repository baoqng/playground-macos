// bloom-deps:
import { Employee, Assignment, Shift } from '../types';
import { calculateShiftPay } from './calculateShiftPay';

export function calculateEmployeeWeeklyPay(employee: Employee, assignments: Assignment[], shifts: Shift[]): number {
  const shiftMap = new Map<string, Shift>();
  for (const shift of shifts) {
    shiftMap.set(shift.id, shift);
  }

  let total = 0;
  for (const assignment of assignments) {
    if (assignment.employeeId !== employee.id) {
      continue;
    }
    const shift = shiftMap.get(assignment.shiftId);
    if (!shift) {
      continue;
    }
    total += calculateShiftPay(shift, employee.hourlyWage);
  }
  return total;
}