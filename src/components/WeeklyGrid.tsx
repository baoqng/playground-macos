// bloom-deps: react@^18

import React from 'react';
import { Weekday, WEEKDAY_ORDER } from '../types';
import { GridRow } from '../grid/buildGridData';

function formatTime(minutes: number): string {
  return String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0');
}

function formatShift(startTime: number, endTime: number): string {
  return formatTime(startTime) + '–' + formatTime(endTime);
}

export function WeeklyGrid(props: {
  gridData: GridRow[];
  onAssignClick?: (employeeId: string, weekday: Weekday) => void;
}): JSX.Element {
  const { gridData, onAssignClick } = props;

  return (
    <table data-testid="weekly-grid">
      <thead>
        <tr>
          <th>Employee</th>
          {WEEKDAY_ORDER.map((day) => (
            <th key={day}>{day}</th>
          ))}
          <th>Total Hours</th>
          <th>Total Pay</th>
        </tr>
      </thead>
      <tbody>
        {gridData.map((row) => (
          <tr key={row.employee.id}>
            <td>{row.employee.name}</td>
            {WEEKDAY_ORDER.map((day) => {
              const cell = row.cells[day];
              const shifts = cell ? cell.shifts : [];
              return (
                <td
                  key={day}
                  onClick={onAssignClick ? () => onAssignClick(row.employee.id, day) : undefined}
                  style={onAssignClick ? { cursor: 'pointer' } : undefined}
                >
                  {shifts.map((shift, idx) => (
                    <div key={shift.id ?? idx}>
                      {formatShift(shift.startTime, shift.endTime)}
                    </div>
                  ))}
                </td>
              );
            })}
            <td>{(row.totalMinutes / 60).toFixed(1)}</td>
            <td>{'$' + (row.totalPayCents / 100).toFixed(2)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}