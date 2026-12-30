// bloom-deps:
import { Employee, Shift, Assignment, Weekday, WEEKDAY_ORDER } from '../types';
import { getTotalPlannedMinutes } from '../utils/getTotalPlannedMinutes';
import { calculateEmployeeWeeklyPay } from '../pay/calculateEmployeeWeeklyPay';

export interface GridCell {
  shifts: Shift[];
  assignments: Assignment[];
}

export interface GridRow {
  employee: Employee;
  cells: Record<Weekday, GridCell>;
  totalMinutes: number;
  totalPayCents: number;
}

export function buildGridData(
  employees: Employee[],
  shifts: Shift[],
  assignments: Assignment[]
): GridRow[] {
  if (employees.length === 0) {
    return [];
  }

  const shiftMap = new Map<string, Shift>();
  for (const shift of shifts) {
    shiftMap.set(shift.id, shift);
  }

  return employees.map((employee) => {
    const employeeAssignments = assignments.filter(
      (a) => a.employeeId === employee.id
    );

    const cells = {} as Record<Weekday, GridCell>;
    for (const weekday of WEEKDAY_ORDER) {
      cells[weekday] = { shifts: [], assignments: [] };
    }

    for (const assignment of employeeAssignments) {
      const shift = shiftMap.get(assignment.shiftId);
      if (!shift) {
        continue;
      }
      const weekday = shift.weekday;
      const cell = cells[weekday];
      if (!cell.shifts.some((s) => s.id === shift.id)) {
        cell.shifts.push(shift);
      }
      if (!cell.assignments.some((a) => a.id === assignment.id)) {
        cell.assignments.push(assignment);
      }
    }

    const totalMinutes = getTotalPlannedMinutes(employee.id, assignments, shifts);
    const totalPayCents = calculateEmployeeWeeklyPay(employee, assignments, shifts);

    return {
      employee,
      cells,
      totalMinutes,
      totalPayCents,
    };
  });
}