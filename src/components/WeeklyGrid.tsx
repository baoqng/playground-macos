// bloom-deps: react@^18

import React from 'react';
import { AppState, Weekday } from '../types';
import { WEEKDAYS } from '../types';
import { getEmployeeWeeklyHours } from '../utils/getEmployeeWeeklyHours';
import { computeEmployeeWeeklyPay } from '../utils/computeEmployeeWeeklyPay';

export function WeeklyGrid(props: { state: AppState; onSelectShift: (shiftId: string) => void }): JSX.Element {
  const { state, onSelectShift } = props;

  if (state.employees.length === 0) {
    return (
      <table className="weekly-grid">
        <tbody>
          <tr>
            <td>No employees to display.</td>
          </tr>
        </tbody>
      </table>
    );
  }

  return (
    <table className="weekly-grid">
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
        {state.employees.map((employee) => {
          const totalHours = getEmployeeWeeklyHours(employee.id, state.assignments, state.shifts);
          const totalPayCents = computeEmployeeWeeklyPay(employee.id, state);
          const totalPayDollars = (totalPayCents / 100).toFixed(2);

          return (
            <tr key={employee.id} data-testid={`grid-row-${employee.id}`}>
              <td>{employee.name}</td>
              {WEEKDAYS.map((day: Weekday) => {
                const shiftsForCell = state.shifts.filter((shift) => {
                  if (shift.weekday !== day) return false;
                  return state.assignments.some(
                    (assignment) =>
                      assignment.employeeId === employee.id &&
                      assignment.shiftId === shift.id
                  );
                });

                return (
                  <td key={day}>
                    {shiftsForCell.map((shift) => (
                      <span
                        key={shift.id}
                        onClick={() => onSelectShift(shift.id)}
                        style={{ cursor: 'pointer', display: 'block' }}
                      >
                        {shift.startTime}–{shift.endTime}
                      </span>
                    ))}
                  </td>
                );
              })}
              <td>{totalHours.toFixed(1)}</td>
              <td>${totalPayDollars}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}