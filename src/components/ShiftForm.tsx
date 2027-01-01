// bloom-deps: react@^18

import React, { useState } from 'react';
import { Shift, Role, WEEKDAYS } from '../types';
import { generateId } from '../utils/generateId';

const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

function isValidTime(value: string): boolean {
  return TIME_REGEX.test(value);
}

function isValidRequiredCount(value: number): boolean {
  return Number.isInteger(value) && value >= 1;
}

export function ShiftForm(props: { onSave: (shift: Shift) => void; initial?: Shift | null }): JSX.Element {
  const { onSave, initial } = props;

  const [weekday, setWeekday] = useState<string>(initial?.weekday ?? WEEKDAYS[0]);
  const [startTime, setStartTime] = useState<string>(initial?.startTime ?? '');
  const [endTime, setEndTime] = useState<string>(initial?.endTime ?? '');
  const [role, setRole] = useState<string>(initial?.role ?? 'cook');
  const [requiredCount, setRequiredCount] = useState<string>(
    initial?.requiredCount !== undefined ? String(initial.requiredCount) : '1'
  );

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!isValidTime(startTime)) return;
    if (!isValidTime(endTime)) return;

    const count = Number(requiredCount);
    if (!isValidRequiredCount(count)) return;

    const shift: Shift = {
      id: initial?.id ?? generateId(),
      weekday: weekday as Shift['weekday'],
      startTime,
      endTime,
      role: role as Role,
      requiredCount: count,
    };

    onSave(shift);
  };

  return (
    <form className="shift-form" onSubmit={handleSubmit}>
      <div>
        <label htmlFor="shift-weekday">Weekday</label>
        <select
          id="shift-weekday"
          name="weekday"
          value={weekday}
          onChange={(e) => setWeekday(e.target.value)}
        >
          {WEEKDAYS.map((day) => (
            <option key={day} value={day}>
              {day}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="shift-startTime">Start Time</label>
        <input
          id="shift-startTime"
          type="time"
          name="startTime"
          value={startTime}
          onChange={(e) => setStartTime(e.target.value)}
        />
      </div>

      <div>
        <label htmlFor="shift-endTime">End Time</label>
        <input
          id="shift-endTime"
          type="time"
          name="endTime"
          value={endTime}
          onChange={(e) => setEndTime(e.target.value)}
        />
      </div>

      <div>
        <label htmlFor="shift-role">Role</label>
        <select
          id="shift-role"
          name="role"
          value={role}
          onChange={(e) => setRole(e.target.value)}
        >
          <option value="cook">cook</option>
          <option value="waiter">waiter</option>
          <option value="bartender">bartender</option>
        </select>
      </div>

      <div>
        <label htmlFor="shift-requiredCount">Required Count</label>
        <input
          id="shift-requiredCount"
          type="number"
          name="requiredCount"
          min={1}
          value={requiredCount}
          onChange={(e) => setRequiredCount(e.target.value)}
        />
      </div>

      <button type="submit">Save Shift</button>
    </form>
  );
}