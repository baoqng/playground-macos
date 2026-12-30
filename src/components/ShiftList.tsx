// bloom-deps: react@^18
import React from 'react';
import { Shift } from '../types';

export function ShiftList(props: {
  shifts: Shift[];
  onDelete: (shiftId: string) => void;
  onEdit: (shift: Shift) => void;
}): JSX.Element {
  const { shifts, onDelete, onEdit } = props;

  if (shifts.length === 0) {
    return <div>No shifts added</div>;
  }

  const formatTime = (hour: number): string => {
    return String(hour).padStart(2, '0') + ':00';
  };

  return (
    <table>
      <thead>
        <tr>
          <th>Weekday</th>
          <th>Time</th>
          <th>Role</th>
          <th>People Needed</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {shifts.map((shift) => (
          <tr key={shift.id}>
            <td>{shift.weekday.charAt(0).toUpperCase() + shift.weekday.slice(1)}</td>
            <td>{formatTime(shift.startTime) + '–' + formatTime(shift.endTime)}</td>
            <td>{shift.roleNeeded}</td>
            <td>{shift.peopleNeeded}</td>
            <td>
              <button
                data-testid={`edit-shift-${shift.id}`}
                onClick={() => onEdit(shift)}
              >
                Edit
              </button>
              <button
                data-testid={`delete-shift-${shift.id}`}
                onClick={() => onDelete(shift.id)}
              >
                Delete
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}