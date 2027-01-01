// bloom-deps: react@^18
import React from 'react';
import { Shift } from '../types';

export function ShiftList(props: {
  shifts: Shift[];
  onEdit: (shift: Shift) => void;
  onDelete: (shiftId: string) => void;
}): JSX.Element {
  const { shifts, onEdit, onDelete } = props;

  if (shifts.length === 0) {
    return <span>No shifts added.</span>;
  }

  return (
    <div className="shift-list">
      <table>
        <thead>
          <tr>
            <th>Weekday</th>
            <th>Start Time</th>
            <th>End Time</th>
            <th>Role</th>
            <th>Required Count</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {shifts.map((shift) => (
            <tr key={shift.id} data-testid={`shift-${shift.id}`}>
              <td>{shift.weekday}</td>
              <td>{shift.startTime}</td>
              <td>{shift.endTime}</td>
              <td>{shift.role}</td>
              <td>{shift.requiredCount}</td>
              <td>
                <button onClick={() => onEdit(shift)}>Edit</button>
                <button onClick={() => onDelete(shift.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}