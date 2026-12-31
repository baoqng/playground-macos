// bloom-deps:
import { Employee, Shift, Assignment, Weekday, WEEKDAY_ORDER } from '../types';
import { getShiftDurationHours } from '../utils/getShiftDurationHours';
import { calculateShiftPay } from '../utils/calculateShiftPay';

export interface ShiftSummary {
  shiftId: string;
  startTime: number;
  endTime: number;
}

export interface GridRow {
  employeeId: string;
  employeeName: string;
  role: string;
  days: Record<Weekday, ShiftSummary[]>;
  totalHours: number;
  totalPay: number;
}

function createEmptyDays(): Record<Weekday, ShiftSummary[]> {
  const days = {} as Record<Weekday, ShiftSummary[]>;
  for (const weekday of WEEKDAY_ORDER) {
    days[weekday] = [];
  }
  return days;
}

export function computeGridData(
  employees: Employee[],
  shifts: Shift[],
  assignments: Assignment[]
): GridRow[] {
  const shiftMap = new Map<string, Shift>();
  for (const shift of shifts) {
    shiftMap.set(shift.id, shift);
  }

  return employees.map((employee) => {
    const days = createEmptyDays();
    let totalHours = 0;
    let totalPay = 0;

    const employeeAssignments = assignments.filter(
      (a) => a.employeeId === employee.id
    );

    for (const assignment of employeeAssignments) {
      const shift = shiftMap.get(assignment.shiftId);
      if (!shift) continue;

      days[shift.weekday].push({
        shiftId: shift.id,
        startTime: shift.startTime,
        endTime: shift.endTime,
      });

      totalHours += getShiftDurationHours(shift.startTime, shift.endTime);
      totalPay += calculateShiftPay(
        shift.weekday,
        shift.startTime,
        shift.endTime,
        employee.hourlyWage
      );
    }

    return {
      employeeId: employee.id,
      employeeName: employee.name,
      role: employee.role,
      days,
      totalHours,
      totalPay,
    };
  });
}