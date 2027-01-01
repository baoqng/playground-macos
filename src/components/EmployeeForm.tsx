// bloom-deps: react@^18

import React, { useState } from 'react';
import { Employee, Role, WEEKDAYS } from '../types';
import { generateId } from '../utils/generateId';

export function EmployeeForm(props: { onSave: (employee: Employee) => void; initial?: Employee | null }): JSX.Element {
  const { onSave, initial } = props;

  const [name, setName] = useState<string>(initial ? initial.name : '');
  const [role, setRole] = useState<Role>(initial ? initial.role : 'cook');
  const [hourlyWage, setHourlyWage] = useState<string>(initial ? String(initial.hourlyWage / 100) : '');
  const [maxHoursPerWeek, setMaxHoursPerWeek] = useState<string>(initial ? String(initial.maxHoursPerWeek) : '');
  const [unavailableDays, setUnavailableDays] = useState<boolean[]>(
    WEEKDAYS.map((day) => (initial ? initial.unavailableDays.includes(day) : false))
  );

  const handleDayChange = (index: number, checked: boolean) => {
    setUnavailableDays((prev) => {
      const next = [...prev];
      next[index] = checked;
      return next;
    });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedName = name.trim();
    if (trimmedName === '') return;

    const parsedWage = parseFloat(hourlyWage);
    if (isNaN(parsedWage) || parsedWage <= 0) return;

    const parsedMaxHours = parseFloat(maxHoursPerWeek);
    if (isNaN(parsedMaxHours) || parsedMaxHours <= 0) return;

    const selectedUnavailableDays = WEEKDAYS.filter((_, index) => unavailableDays[index]);

    const employee: Employee = {
      id: initial ? initial.id : generateId(),
      name: trimmedName,
      role,
      hourlyWage: Math.round(parseFloat(hourlyWage) * 100),
      maxHoursPerWeek: parsedMaxHours,
      unavailableDays: selectedUnavailableDays,
    };

    onSave(employee);
  };

  return (
    <form className="employee-form" onSubmit={handleSubmit}>
      <div>
        <label>
          Name:
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
      </div>
      <div>
        <label>
          Role:
          <select value={role} onChange={(e) => setRole(e.target.value as Role)}>
            <option value="cook">cook</option>
            <option value="waiter">waiter</option>
            <option value="bartender">bartender</option>
          </select>
        </label>
      </div>
      <div>
        <label>
          Hourly Wage:
          <input
            type="number"
            value={hourlyWage}
            onChange={(e) => setHourlyWage(e.target.value)}
            step="any"
          />
        </label>
      </div>
      <div>
        <label>
          Max Hours Per Week:
          <input
            type="number"
            value={maxHoursPerWeek}
            onChange={(e) => setMaxHoursPerWeek(e.target.value)}
            step="any"
          />
        </label>
      </div>
      <div>
        {WEEKDAYS.map((day, index) => (
          <label key={day}>
            <input
              type="checkbox"
              checked={unavailableDays[index]}
              onChange={(e) => handleDayChange(index, e.target.checked)}
            />
            {day}
          </label>
        ))}
      </div>
      <button type="submit">Save Employee</button>
    </form>
  );
}