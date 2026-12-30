// bloom-deps: react@^18

import React, { useState } from 'react';
import { Shift, Role, Weekday, WEEKDAYS } from '../types';
import { generateId } from '../utils/generateId';

export function ShiftForm(props: { onSave: (shift: Shift) => void; existingShift?: Shift }): JSX.Element {
  const { onSave, existingShift } = props;

  const [weekday, setWeekday] = useState<Weekday>(existingShift ? existingShift.weekday : WEEKDAYS[0]);
  const [startTimeStr, setStartTimeStr] = useState<string>(existingShift ? String(existingShift.startTime) : '0');
  const [endTimeStr, setEndTimeStr] = useState<string>(existingShift ? String(existingShift.endTime) : '0');
  const [roleNeeded, setRoleNeeded] = useState<Role>(existingShift ? existingShift.roleNeeded : 'cook');
  const [peopleNeededStr, setPeopleNeededStr] = useState<string>(existingShift ? String(existingShift.peopleNeeded) : '1');
  const [errorMessages, setErrorMessages] = useState<string[]>([]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const errors: string[] = [];

    // Validate startTime
    const startTimeParsed = parseInt(startTimeStr, 10);
    const startTimeNum = Number(startTimeStr);
    if (
      startTimeStr === '' ||
      startTimeStr.includes('.') ||
      startTimeNum !== startTimeParsed ||
      startTimeParsed < 0 ||
      startTimeParsed > 23
    ) {
      errors.push('startTime must be an integer between 0 and 23');
    }

    // Validate endTime
    const endTimeParsed = parseInt(endTimeStr, 10);
    const endTimeNum = Number(endTimeStr);
    if (
      endTimeStr === '' ||
      endTimeStr.includes('.') ||
      endTimeNum !== endTimeParsed ||
      endTimeParsed < 0 ||
      endTimeParsed > 23
    ) {
      errors.push('endTime must be an integer between 0 and 23');
    }

    // Validate peopleNeeded
    const peopleNeededNum = Number(peopleNeededStr);
    const peopleNeededParsed = parseInt(peopleNeededStr, 10);
    if (
      peopleNeededStr === '' ||
      peopleNeededStr.includes('.') ||
      peopleNeededNum !== peopleNeededParsed ||
      !Number.isInteger(peopleNeededNum) ||
      peopleNeededNum < 1
    ) {
      errors.push('peopleNeeded must be a positive integer');
    }

    if (errors.length > 0) {
      setErrorMessages(errors);
      return;
    }

    setErrorMessages([]);

    const shift: Shift = {
      id: existingShift ? existingShift.id : generateId(),
      weekday,
      startTime: parseInt(startTimeStr, 10),
      endTime: parseInt(endTimeStr, 10),
      roleNeeded,
      peopleNeeded: Number(peopleNeededStr),
    };

    onSave(shift);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label>Weekday</label>
        <select
          data-testid="select-weekday"
          value={weekday}
          onChange={(e) => setWeekday(e.target.value as Weekday)}
        >
          {WEEKDAYS.map((day) => (
            <option key={day} value={day}>
              {day}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label>Start Time</label>
        <input
          data-testid="input-starttime"
          type="number"
          value={startTimeStr}
          onChange={(e) => setStartTimeStr(e.target.value)}
        />
      </div>

      <div>
        <label>End Time</label>
        <input
          data-testid="input-endtime"
          type="number"
          value={endTimeStr}
          onChange={(e) => setEndTimeStr(e.target.value)}
        />
      </div>

      <div>
        <label>Role Needed</label>
        <select
          data-testid="select-roleneeded"
          value={roleNeeded}
          onChange={(e) => setRoleNeeded(e.target.value as Role)}
        >
          <option value="cook">cook</option>
          <option value="waiter">waiter</option>
          <option value="bartender">bartender</option>
        </select>
      </div>

      <div>
        <label>People Needed</label>
        <input
          data-testid="input-peopleneeded"
          type="number"
          value={peopleNeededStr}
          onChange={(e) => setPeopleNeededStr(e.target.value)}
        />
      </div>

      {errorMessages.length > 0 && (
        <div data-testid="error-message">
          {errorMessages.join('; ')}
        </div>
      )}

      <button data-testid="btn-save-shift" type="submit">
        Save Shift
      </button>
    </form>
  );
}