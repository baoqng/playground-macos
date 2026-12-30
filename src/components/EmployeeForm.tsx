// bloom-deps: react@^18

import React, { useState } from 'react';
import { Employee, Role, Weekday, WEEKDAYS } from '../types';
import { generateId } from '../utils/generateId';

export function EmployeeForm(props: {
  onSave: (employee: Employee) => void;
  existingEmployee?: Employee;
}): JSX.Element {
  const { onSave, existingEmployee } = props;

  const [name, setName] = useState<string>(existingEmployee ? existingEmployee.name : '');
  const [role, setRole] = useState<Role>(existingEmployee ? existingEmployee.role : 'cook');
  const [wage, setWage] = useState<string>(existingEmployee ? String(existingEmployee.hourlyWage) : '');
  const [maxHours, setMaxHours] = useState<string>(existingEmployee ? String(existingEmployee.maxHoursPerWeek) : '');
  const [unavailableDays, setUnavailableDays] = useState<Weekday[]>(existingEmployee ? existingEmployee.unavailableDays : []);

  const [errorName, setErrorName] = useState<string>('');
  const [errorWage, setErrorWage] = useState<string>('');
  const [errorMaxHours, setErrorMaxHours] = useState<string>('');

  const handleCheckboxChange = (day: Weekday, checked: boolean) => {
    if (checked) {
      setUnavailableDays(prev => [...prev, day]);
    } else {
      setUnavailableDays(prev => prev.filter(d => d !== day));
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedName = name.trim();
    const parsedWage = parseFloat(wage);
    const parsedMaxHours = parseFloat(maxHours);

    let valid = true;

    if (trimmedName.length === 0) {
      setErrorName('Name is required.');
      valid = false;
    } else {
      setErrorName('');
    }

    if (!(parsedWage > 0)) {
      setErrorWage('Hourly wage must be greater than 0.');
      valid = false;
    } else {
      setErrorWage('');
    }

    if (!(parsedMaxHours > 0)) {
      setErrorMaxHours('Max hours per week must be greater than 0.');
      valid = false;
    } else {
      setErrorMaxHours('');
    }

    if (!valid) {
      return;
    }

    const employee: Employee = {
      id: existingEmployee ? existingEmployee.id : generateId(),
      name: trimmedName,
      role: role,
      hourlyWage: parsedWage,
      maxHoursPerWeek: parsedMaxHours,
      unavailableDays: unavailableDays,
    };

    onSave(employee);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label htmlFor="input-name">Name</label>
        <input
          id="input-name"
          data-testid="input-name"
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
        />
        <span data-testid="error-name">{errorName}</span>
      </div>

      <div>
        <label htmlFor="select-role">Role</label>
        <select
          id="select-role"
          data-testid="select-role"
          value={role}
          onChange={e => setRole(e.target.value as Role)}
        >
          <option value="cook">cook</option>
          <option value="waiter">waiter</option>
          <option value="bartender">bartender</option>
        </select>
      </div>

      <div>
        <label htmlFor="input-wage">Hourly Wage</label>
        <input
          id="input-wage"
          data-testid="input-wage"
          type="number"
          value={wage}
          onChange={e => setWage(e.target.value)}
        />
        <span data-testid="error-wage">{errorWage}</span>
      </div>

      <div>
        <label htmlFor="input-maxhours">Max Hours Per Week</label>
        <input
          id="input-maxhours"
          data-testid="input-maxhours"
          type="number"
          value={maxHours}
          onChange={e => setMaxHours(e.target.value)}
        />
        <span data-testid="error-maxhours">{errorMaxHours}</span>
      </div>

      <div>
        <fieldset>
          <legend>Unavailable Days</legend>
          {WEEKDAYS.map((day: Weekday) => (
            <label key={day}>
              <input
                type="checkbox"
                data-testid={`checkbox-${day}`}
                checked={unavailableDays.includes(day)}
                onChange={e => handleCheckboxChange(day, e.target.checked)}
              />
              {day}
            </label>
          ))}
        </fieldset>
      </div>

      <button type="submit" data-testid="btn-save">Save</button>
    </form>
  );
}