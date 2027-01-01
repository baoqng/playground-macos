// bloom-deps:
import type { Employee, Shift, Assignment } from '../types';
import { getShiftDurationHours } from './shiftTime';
import { computeShiftPay } from './computeShiftPay';

export function computeEmployeeSummary(
  employee: Employee,
  allShifts: Shift[],
  assignments: Assignment[]
): { totalHours: number; totalPay: number } {
  const employeeAssignments = assignments.filter(
    (a) => a.employeeId === employee.id
  );

  let totalHours = 0;
  let totalPay = 0;

  for (const assignment of employeeAssignments) {
    const shift = allShifts.find((s) => s.id === assignment.shiftId);
    if (!shift) {
      continue;
    }

    totalHours += getShiftDurationHours(shift.startTime, shift.endTime);
    totalPay += computeShiftPay(
      shift.weekday,
      shift.startTime,
      shift.endTime,
      employee.hourlyWage
    );
  }

  return { totalHours, totalPay };
}