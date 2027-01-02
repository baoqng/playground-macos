// bloom-deps: react@^18
import React from 'react';
import { Employee, WEEKDAY_ORDER } from '../types';

export function EmployeeList(props: {
  employees: Employee[];
  onDelete: (id: string) => void;
}): JSX.Element {
  const { employees, onDelete } = props;

  if (employees.length === 0) {
    return <span>No employees added.</span>;
  }

  return (
    <ul>
      {employees.map((employee) => {
        const sortedDays = employee.unavailableDays.length > 0
          ? [...employee.unavailableDays].sort(
              (a, b) => WEEKDAY_ORDER[a] - WEEKDAY_ORDER[b]
            )
          : [];

        const unavailableText = sortedDays.length > 0
          ? sortedDays.join(', ')
          : 'None';

        return (
          <li key={employee.id}>
            {`${employee.name} — ${employee.role} — $${employee.hourlyWage}/hr — Max ${employee.maxHoursPerWeek}h/week`}
            {' '}
            {unavailableText}
            {' '}
            <button onClick={() => onDelete(employee.id)}>Delete</button>
          </li>
        );
      })}
    </ul>
  );
}