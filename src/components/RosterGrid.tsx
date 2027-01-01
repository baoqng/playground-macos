// bloom-deps: react@^18

import React from 'react';
import type { AppState, Employee, Weekday } from '../types';
import { WEEKDAY_ORDER } from '../types';
import { computeEmployeeSummary } from '../utils/computeEmployeeSummary';

const WEEKDAYS: Weekday[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export function RosterGrid(props: { state: AppState }): JSX.Element {
  const { state } = props;

  const getShiftsForEmployeeOnWeekday = (employee: Employee, weekday: Weekday) => {
    const employeeAssignments = state.assignments.filter(a => a.employeeId === employee.id);
    const shifts = employeeAssignments
      .map(a => state.shifts.find(s => s.id === a.shiftId))
      .filter((s): s is NonNullable<typeof s> => s !== undefined)
      .filter(s => s.weekday === weekday);
    return shifts;
  };

  return (
    <table>
      <thead>
        <tr>
          <th>Employee</th>
          <th>Monday</th>
          <th>Tuesday</th>
          <th>Wednesday</th>
          <th>Thursday</th>
          <th>Friday</th>
          <th>Saturday</th>
          <th>Sunday</th>
          <th>Total Hours</th>
          <th>Total Pay</th>
        </tr>
      </thead>
      <tbody>
        {state.employees.length === 0 ? (
          <tr>
            <td colSpan={10}>No employees added yet.</td>
          </tr>
        ) : (
          state.employees.map(employee => {
            const summary = computeEmployeeSummary(employee, state.shifts, state.assignments);
            return (
              <tr key={employee.id}>
                <td>{employee.name}</td>
                {WEEKDAYS.map(weekday => {
                  const shifts = getShiftsForEmployeeOnWeekday(employee, weekday);
                  return (
                    <td key={weekday}>
                      {shifts.map((shift, index) => (
                        <React.Fragment key={shift.id}>
                          {index > 0 && <br />}
                          {`${shift.startTime}-${shift.endTime}`}
                        </React.Fragment>
                      ))}
                    </td>
                  );
                })}
                <td>{summary.totalHours}</td>
                <td>{summary.totalPay.toFixed(2)}</td>
              </tr>
            );
          })
        )}
      </tbody>
    </table>
  );
}