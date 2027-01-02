// bloom-deps: react@^18
import React from 'react';
import { Shift } from '../types';

export function ShiftList(props: { shifts: Shift[]; onDelete: (id: string) => void }): JSX.Element {
  if (props.shifts.length === 0) {
    return <span>No shifts defined.</span>;
  }

  return (
    <ul>
      {props.shifts.map((shift) => (
        <li key={shift.id}>
          {shift.weekday} {shift.startTime}–{shift.endTime} — Role: {shift.roleNeeded} — Need: {shift.peopleNeeded}
          <button onClick={() => props.onDelete(shift.id)}>Delete</button>
        </li>
      ))}
    </ul>
  );
}