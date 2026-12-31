// bloom-deps: react@^18

import React from 'react';
import { Weekday, WEEKDAY_ORDER } from '../types';
import { GridRow } from '../views/computeGridData';

export function RosterGrid(props: {
  gridData: GridRow[];
  onCellClick?: (employeeId: string, weekday: Weekday) => void;
}): JSX.Element {
  const { gridData, onCellClick } = props;

  const formatShiftTime = (hour: number): string => {
    return `${hour}:00`;
  };

  return (
    <table data-testid="roster-grid">
      <thead>
        <tr>
          <th>Employee</th>
          <th>Role</th>
          {WEEKDAY_ORDER.map((day) => (
            <th key={day}>{day}</th>
          ))}
          <th>Total Hours</th>
          <th>Total Pay</th>
        </tr>
      </thead>
      <tbody>
        {gridData.map((row) => (
          <tr key={row.employeeId} data-testid={`roster-row-${row.employeeId}`}>
            <td>{row.employeeName}</td>
            <td>{row.role}</td>
            {WEEKDAY_ORDER.map((day) => {
              const shifts = row.days[day];
              const cellContent =
                shifts && shifts.length > 0
                  ? shifts
                      .map(
                        (s) =>
                          `${formatShiftTime(s.startTime)}-${formatShiftTime(s.endTime)}`
                      )
                      .join(', ')
                  : '';
              return (
                <td
                  key={day}
                  data-testid={`cell-${row.employeeId}-${day}`}
                  onClick={
                    onCellClick
                      ? () => onCellClick(row.employeeId, day)
                      : undefined
                  }
                >
                  {cellContent}
                </td>
              );
            })}
            <td>{row.totalHours}</td>
            <td>${row.totalPay.toFixed(2)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}