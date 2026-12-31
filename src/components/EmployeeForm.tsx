// bloom-deps: react@^18

import React, { useState, useEffect } from 'react';
import { Employee, Weekday, WEEKDAY_ORDER } from '../types';

type EmployeeFormValues = Omit<Employee, 'id'>;

const DEFAULT_VALUES: EmployeeFormValues = {
  name: '',
  role: 'cook',
  hourlyWage: 0,
  maxHoursPerWeek: 40,
  unavailableDays: [],
};

function getInitial(initialValues: EmployeeFormValues | null | undefined): EmployeeFormValues {
  if (initialValues != null) {
    return {
      name: initialValues.name,
      role: initialValues.role,
      hourlyWage: initialValues.hourlyWage,
      maxHoursPerWeek: initialValues.maxHoursPerWeek,
      unavailableDays: [...initialValues.unavailableDays],
    };
  }
  return { ...DEFAULT_VALUES, unavailableDays: [] };
}

export function EmployeeForm(props: {
  onSubmit: (employee: Omit<Employee, 'id'>) => void;
  initialValues?: Omit<Employee, 'id'> | null;
}): JSX.Element {
  const { onSubmit, initialValues } = props;

  const [name, setName] = useState<string>(() => getInitial(initialValues).name);
  const [role, setRole] = useState<'cook' | 'waiter' | 'bartender'>(() => getInitial(initialValues).role);
  const [hourlyWage, setHourlyWage] = useState<number>(() => getInitial(initialValues).hourlyWage);
  const [maxHoursPerWeek, setMaxHoursPerWeek] = useState<number>(() => getInitial(initialValues).maxHoursPerWeek);
  const [unavailableDays, setUnavailableDays] = useState<Weekday[]>(() => getInitial(initialValues).unavailableDays);

  useEffect(() => {
    const initial = getInitial(initialValues);
    setName(initial.name);
    setRole(initial.role);
    setHourlyWage(initial.hourlyWage);
    setMaxHoursPerWeek(initial.maxHoursPerWeek);
    setUnavailableDays(initial.unavailableDays);
  }, [initialValues]);

  const handleCheckbox = (day: Weekday, checked: boolean) => {
    setUnavailableDays(prev => {
      if (checked) {
        return prev.includes(day) ? prev : [...prev, day];
      } else {
        return prev.filter(d => d !== day);
      }
    });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (name.trim() === '') {
      return;
    }
    onSubmit({
      name,
      role,
      hourlyWage,
      maxHoursPerWeek,
      unavailableDays: [...unavailableDays],
    });
    if (initialValues == null) {
      setName('');
      setRole('cook');
      setHourlyWage(0);
      setMaxHoursPerWeek(40);
      setUnavailableDays([]);
    }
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
        onChange={e => setRole(e.target.value as 'cook' | 'waiter' | 'bartender')}
      >
        <option value="cook">cook</option>
        <option value="waiter">waiter</option>
        <option value="bartender">bartender</option>
      </select>
      <input
        name="hourlyWage"
        type="number"
        min={0}
        step={0.01}
        value={hourlyWage}
        onChange={e => setHourlyWage(parseFloat(e.target.value) || 0)}
      />
      <input
        name="maxHoursPerWeek"
        type="number"
        min={1}
        value={maxHoursPerWeek}
        onChange={e => setMaxHoursPerWeek(parseInt(e.target.value, 10) || 1)}
      />
      {WEEKDAY_ORDER.map(day => (
        <label key={day}>
          <input
            type="checkbox"
            name={`unavailable-${day}`}
            checked={unavailableDays.includes(day)}
            onChange={e => handleCheckbox(day, e.target.checked)}
          />
          {day}
        </label>
      ))}
      <button type="submit">Save Employee</button>
    </form>
  );
}