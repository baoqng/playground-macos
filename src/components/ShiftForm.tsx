// bloom-deps: react@^18

import React, { useState } from 'react';
import { Shift, Weekday, Role } from '../types';

const WEEKDAY_ORDER: Weekday[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function minutesToHHMM(minutes: number): string {
  return String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0');
}

function hhmmToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function ShiftForm(props: { onSave: (shift: Shift) => void; existingShift?: Shift }): JSX.Element {
  const { onSave, existingShift } = props;

  const [weekday, setWeekday] = useState<Weekday>(
    existingShift ? existingShift.weekday : '' as Weekday
  );
  const [startTime, setStartTime] = useState<string>(
    existingShift !== undefined ? minutesToHHMM(existingShift.startTime) : ''
  );
  const [endTime, setEndTime] = useState<string>(
    existingShift !== undefined ? minutesToHHMM(existingShift.endTime) : ''
  );
  const [role, setRole] = useState<Role>(
    existingShift ? existingShift.role : '' as Role
  );
  const [requiredCount, setRequiredCount] = useState<string>(
    existingShift ? String(existingShift.requiredCount) : ''
  );

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const startMinutes = startTime !== '' ? hhmmToMinutes(startTime) : -1;
    const endMinutes = endTime !== '' ? hhmmToMinutes(endTime) : -1;

    const count = requiredCount !== '' ? Number(requiredCount) : 0;

    if (count < 1) return;
    if (startMinutes < 0 || startMinutes > 1439) return;
    if (endMinutes < 0 || endMinutes > 1439) return;

    const id = existingShift ? existingShift.id : crypto.randomUUID();

    onSave({
      id,
      weekday,
      startTime: startMinutes,
      endTime: endMinutes,
      role,
      requiredCount: count,
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Weekday
        <select
          value={weekday}
          onChange={(e) => setWeekday(e.target.value as Weekday)}
        >
          {WEEKDAY_ORDER.map((day) => (
            <option key={day} value={day}>
              {day}
            </option>
          ))}
        </select>
      </label>

      <label>
        Start Time
        <input
          type="time"
          value={startTime}
          onChange={(e) => setStartTime(e.target.value)}
        />
      </label>

      <label>
        End Time
        <input
          type="time"
          value={endTime}
          onChange={(e) => setEndTime(e.target.value)}
        />
      </label>

      <label>
        Role
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as Role)}
        >
          <option value="cook">cook</option>
          <option value="waiter">waiter</option>
          <option value="bartender">bartender</option>
        </select>
      </label>

      <label>
        People Needed
        <input
          type="number"
          min={1}
          value={requiredCount}
          onChange={(e) => setRequiredCount(e.target.value)}
        />
      </label>

      <button type="submit">Save Shift</button>
    </form>
  );
}