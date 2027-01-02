// bloom-deps: react@^18

import React, { useState } from 'react';
import { Employee, Role, WeekDay, WEEKDAYS } from '../types';

export function EmployeeForm(props: {
  onSubmit: (employee: Omit<Employee, 'id'>) => void;
  initial?: Omit<Employee, 'id'>;
}): JSX.Element {
  const { onSubmit, initial } = props;

  const [name, setName] = useState<string>(initial?.name ?? '');
  const [role, setRole] = useState<Role>(initial?.role ?? 'cook');
  const [hourlyWage, setHourlyWage] = useState<number>(initial?.hourlyWage ?? 0);
  const [maxHoursPerWeek, setMaxHoursPerWeek] = useState<number>(initial?.maxHoursPerWeek ?? 40);
  const [unavailableDays, setUnavailableDays] = useState<WeekDay[]>(initial?.unavailableDays ?? []);

  const handleCheckboxChange = (day: WeekDay, checked: boolean) => {
    if (checked) {
      setUnavailableDays(prev => [...prev, day]);
    } else {
      setUnavailableDays(prev => prev.filter(d => d !== day));
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (name === '') {
      return;
    }
    onSubmit({
      name,
      role,
      hourlyWage,
      maxHoursPerWeek,
      unavailableDays,
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        name="name"
        type="text"
        value={name}
        onChange={e => setName(e.target.value)}
      />
      <select
        name="role"
        value={role}
        onChange={e => setRole(e.target.value as Role)}
      >
        <option value="cook">cook</option>
        <option value="waiter">waiter</option>
        <option value="bartender">bartender</option>
      </select>
      <input
        name="hourlyWage"
        type="number"
        min="0"
        step="0.01"
        value={hourlyWage}
        onChange={e => setHourlyWage(parseFloat(e.target.value))}
      />
      <input
        name="maxHoursPerWeek"
        type="number"
        min="0"
        value={maxHoursPerWeek}
        onChange={e => setMaxHoursPerWeek(parseFloat(e.target.value))}
      />
      {WEEKDAYS.map(day => (
        <input
          key={day}
          type="checkbox"
          value={day}
          checked={unavailableDays.includes(day)}
          onChange={e => handleCheckboxChange(day, e.target.checked)}
        />
      ))}
      <button type="submit">Save Employee</button>
    </form>
  );
}