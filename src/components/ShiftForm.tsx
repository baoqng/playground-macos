// bloom-deps: react@^18

import React, { useState } from 'react';
import { Shift, Role, WeekDay, WEEKDAYS } from '../types';

const ROLES: Role[] = ['cook', 'waiter', 'bartender'];

export function ShiftForm(props: {
  onSubmit: (shift: Omit<Shift, 'id'>) => void;
  initial?: Omit<Shift, 'id'>;
}): JSX.Element {
  const [weekday, setWeekday] = useState<WeekDay>(props.initial?.weekday ?? 'monday');
  const [startTime, setStartTime] = useState<string>(props.initial?.startTime ?? '09:00');
  const [endTime, setEndTime] = useState<string>(props.initial?.endTime ?? '17:00');
  const [roleNeeded, setRoleNeeded] = useState<Role>(props.initial?.roleNeeded ?? 'cook');
  const [peopleNeeded, setPeopleNeeded] = useState<number>(props.initial?.peopleNeeded ?? 1);
  const [peopleError, setPeopleError] = useState<string>('');

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const parsed = Number(peopleNeeded);
    if (!Number.isInteger(parsed) || parsed < 1) {
      setPeopleError('People needed must be a whole number of at least 1.');
      return;
    }

    setPeopleError('');
    props.onSubmit({
      weekday,
      startTime,
      endTime,
      roleNeeded,
      peopleNeeded: parsed,
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Weekday
        <select
          value={weekday}
          onChange={(e) => setWeekday(e.target.value as WeekDay)}
        >
          {WEEKDAYS.map((day) => (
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
        Role Needed
        <select
          value={roleNeeded}
          onChange={(e) => setRoleNeeded(e.target.value as Role)}
        >
          {ROLES.map((role) => (
            <option key={role} value={role}>
              {role}
            </option>
          ))}
        </select>
      </label>

      <label>
        People Needed
        <input
          type="number"
          min={1}
          value={peopleNeeded}
          onChange={(e) => {
            const val = Number(e.target.value);
            setPeopleNeeded(val);
          }}
        />
      </label>
      {peopleError && <span>{peopleError}</span>}

      <button type="submit">Save Shift</button>
    </form>
  );
}