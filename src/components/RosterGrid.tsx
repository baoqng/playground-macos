import React from 'react';
import { AppState, WEEKDAYS, Employee, Shift } from '../types';
import { getEmployeeShifts } from '../utils/getEmployeeShifts';
import { computeEmployeeTotalHours } from '../utils/computeEmployeeTotalHours';
import { computeEmployeePay } from '../pay/computeEmployeePay';

export function RosterGrid(props: { state: AppState }): JSX.Element {
  const { state } = props;

  if (state.employees.length === 0) {
    return <span>No employees to display.</span>;
  }

  return (
    <table>
      <thead>
        <tr>
          <th></th>
          {WEEKDAYS.map((day) => (
            <th key={day}>{day}</th>
          ))}
          <th>Total Hours</th>
          <th>Total Pay</th>
        </tr>
      </thead>
      <tbody>
        {state.employees.map((employee: Employee) => {
          const assignedShifts: Shift[] = getEmployeeShifts(
            employee.id,
            state.assignments,
            state.shifts
          );

          const totalHours = computeEmployeeTotalHours(assignedShifts);
          const totalPay = computeEmployeePay(employee, assignedShifts);

          return (
            <tr key={employee.id}>
              <td>{employee.name}</td>
              {WEEKDAYS.map((day) => {
                const dayShifts = assignedShifts.filter(
                  (shift) => shift.weekday === day
                );

                if (dayShifts.length === 0) {
                  return <td key={day}></td>;
                }

                const cells: React.ReactNode[] = [];
                dayShifts.forEach((shift, index) => {
                  if (index > 0) {
                    cells.push(<br key={`br-${index}`} />);
                  }
                  cells.push(
                    <React.Fragment key={shift.id}>
                      {shift.startTime}{"\u2013"}{shift.endTime}
                    </React.Fragment>
                  );
                });

                return <td key={day}>{cells}</td>;
              })}
              <td>{String(totalHours)}</td>
              <td>${totalPay.toFixed(2)}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}