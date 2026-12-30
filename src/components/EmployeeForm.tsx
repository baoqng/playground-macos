// bloom-deps: react@^18

import React, { useState } from 'react';
import { Employee, Weekday, Role } from '../types';

const WEEKDAY_ORDER: Weekday[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export function EmployeeForm(props: { onSave: (employee: Employee) => void; existingEmployee?: Employee }): JSX.Element {
  const { onSave, existingEmployee } = props;

  const [name, setName] = useState<string>(existingEmployee ? existingEmployee.name : '');
  const [role, setRole] = useState<Role>(existingEmployee ? existingEmployee.role : 'cook');
  const [hourlyWage, setHourlyWage] = useState<string>(
    existingEmployee ? (existingEmployee.hourlyWage / 100).toFixed(2) : ''
  );
  const [maxHoursPerWeek, setMaxHoursPerWeek] = useState<string>(
    existingEmployee ? String(existingEmployee.maxHoursPerWeek) : ''
  );
  const [unavailableDays, setUnavailableDays] = useState<Weekday[]>(
    existingEmployee ? existingEmployee.unavailableDays : []
  );

  const handleDayChange = (day: Weekday, checked: boolean) => {
    if (checked) {
      setUnavailableDays(prev => [...prev, day]);
    } else {
      setUnavailableDays(prev => prev.filter(d => d !== day));
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const parsedWage = Math.round(parseFloat(hourlyWage) * 100);
    const parsedMaxHours = parseFloat(maxHoursPerWeek);

    if (!name || parsedWage <= 0 || parsedMaxHours <= 0) {
      return;
    }

    const employee: Employee = {
      id: existingEmployee ? existingEmployee.id : crypto.randomUUID(),
      name,
      role,
      hourlyWage: parsedWage,
      maxHoursPerWeek: parsedMaxHours,
      unavailableDays,
    };

    onSave(employee);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label>
          Name
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
          />
        </label>
      </div>
      <div>
        <label>
          Role
          <select value={role} onChange={e => setRole(e.target.value as Role)}>
            <option value="cook">cook</option>
            <option value="waiter">waiter</option>
            <option value="bartender">bartender</option>
          </select>
        </label>
      </div>
      <div>
        <label>
          Hourly Wage ($)
          <input
            type="number"
            value={hourlyWage}
            onChange={e => setHourlyWage(e.target.value)}
          />
        </label>
      </div>
      <div>
        <label>
          Max Hours/Week
          <input
            type="number"
            value={maxHoursPerWeek}
            onChange={e => setMaxHoursPerWeek(e.target.value)}
          />
        </label>
      </div>
      <div>
        {WEEKDAY_ORDER.map(day => (
          <label key={day}>
            <input
              type="checkbox"
              checked={unavailableDays.includes(day)}
              onChange={e => handleDayChange(day, e.target.checked)}
            />
            {day}
          </label>
        ))}
      </div>
      <button type="submit">Save Employee</button>
    </form>
  );
}