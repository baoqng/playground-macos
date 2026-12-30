// bloom-deps: react@^18

import React from 'react';
import { Employee, Shift, Assignment, WEEKDAYS } from '../types';
import { getShiftDuration } from '../utils/getShiftDuration';
import { getEmployeeTotalHours } from '../utils/getEmployeeTotalHours';
import { getEmployeeTotalPay } from '../utils/getEmployeeTotalPay';

export function RosterGrid(props: { employees: Employee[]; shifts: Shift[]; assignments: Assignment[] }): JSX.Element {
  const { employees, shifts, assignments } = props;

  function formatShift(shift: Shift): string {
    return `${String(shift.startTime).padStart(2, '0')}:00-${String(shift.endTime).padStart(2, '0')}:00`;
  }

  return (
    <table data-testid="roster-grid">
      <thead>
        <tr>
          <th>Employee</th>
          {WEEKDAYS.map((day) => (
            <th key={day}>{day}</th>
          ))}
          <th>Total Hours</th>
          <th>Total Pay</th>
        </tr>
      </thead>
      <tbody>
        {employees.map((employee) => {
          const totalHours = String(Math.round(getEmployeeTotalHours(employee.id, shifts, assignments)));
          const totalPay = getEmployeeTotalPay(employee, shifts, assignments).toFixed(2);

          return (
            <tr key={employee.id}>
              <td>{employee.name}</td>
              {WEEKDAYS.map((day) => {
                const matchedShifts = shifts.filter((shift) =>
                  shift.weekday === day &&
                  assignments.some(
                    (assignment) =>
                      assignment.shiftId === shift.id &&
                      assignment.employeeId === employee.id
                  )
                );

                if (matchedShifts.length === 0) {
                  return <td key={day}></td>;
                }

                return (
                  <td key={day}>
                    {matchedShifts.map((shift) => (
                      <div key={shift.id}>{formatShift(shift)}</div>
                    ))}
                  </td>
                );
              })}
              <td>{totalHours}</td>
              <td>{totalPay}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}