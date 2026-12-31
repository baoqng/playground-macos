// bloom-deps: react@^18

import React, { useState } from 'react';
import { Shift, Weekday, WEEKDAY_ORDER } from '../types';

export function ShiftForm(props: {
  onSubmit: (shift: Omit<Shift, 'id'>) => void;
  initialValues?: Omit<Shift, 'id'> | null;
}): JSX.Element {
  const defaults = {
    weekday: 'Monday' as Weekday,
    startTime: 9,
    endTime: 17,
    role: 'cook' as 'cook' | 'waiter' | 'bartender',
    requiredCount: 1,
  };

  const initial = props.initialValues ?? defaults;

  const [weekday, setWeekday] = useState<Weekday>(initial.weekday);
  const [startTimeRaw, setStartTimeRaw] = useState<string>(String(initial.startTime));
  const [endTimeRaw, setEndTimeRaw] = useState<string>(String(initial.endTime));
  const [role, setRole] = useState<'cook' | 'waiter' | 'bartender'>(initial.role);
  const [requiredCount, setRequiredCount] = useState<number>(initial.requiredCount);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const startTimeParsed = Number(startTimeRaw);
    const endTimeParsed = Number(endTimeRaw);

    const startInt = Number.isInteger(startTimeParsed) && startTimeParsed >= 0 && startTimeParsed <= 23;
    const endInt = Number.isInteger(endTimeParsed) && endTimeParsed >= 0 && endTimeParsed <= 23;
    const countValid = requiredCount >= 1;

    if (!startInt || !endInt || !countValid) {
      return;
    }

    props.onSubmit({ weekday, startTime: startTimeParsed, endTime: endTimeParsed, role, requiredCount });
  };

  return (
    <form onSubmit={handleSubmit}>
      <select
        name="weekday"
        value={weekday}
        onChange={(e) => setWeekday(e.target.value as Weekday)}
      >
        {WEEKDAY_ORDER.map((day) => (
          <option key={day} value={day}>
            {day}
          </option>
        ))}
      </select>

      <input
        name="startTime"
        type="number"
        min={0}
        max={23}
        value={startTimeRaw}
        onChange={(e) => setStartTimeRaw(e.target.value)}
      />

      <input
        name="endTime"
        type="number"
        min={0}
        max={23}
        value={endTimeRaw}
        onChange={(e) => setEndTimeRaw(e.target.value)}
      />

      <select
        name="role"
        value={role}
        onChange={(e) => setRole(e.target.value as 'cook' | 'waiter' | 'bartender')}
      >
        <option value="cook">cook</option>
        <option value="waiter">waiter</option>
        <option value="bartender">bartender</option>
      </select>

      <input
        name="requiredCount"
        type="number"
        min={1}
        value={requiredCount}
        onChange={(e) => setRequiredCount(parseInt(e.target.value, 10))}
      />

      <button type="submit">Save Shift</button>
    </form>
  );
}