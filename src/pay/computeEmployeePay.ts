// bloom-deps:
import { Employee, Shift } from '../types';
import { computeShiftPay } from './computeShiftPay';

export function computeEmployeePay(employee: Employee, assignedShifts: Shift[]): number {
  if (assignedShifts.length === 0) {
    return 0;
  }

  let total = 0;
  for (const shift of assignedShifts) {
    total += computeShiftPay(shift, employee.hourlyWage);
  }

  return Math.round(total * 100) / 100;
}