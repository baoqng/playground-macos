// bloom-deps: react@^18
import React from 'react';
import { Employee } from '../types';

export function EmployeeList(props: {
  employees: Employee[];
  onEdit: (employee: Employee) => void;
  onDelete: (employeeId: string) => void;
}): JSX.Element {
  const { employees, onEdit, onDelete } = props;

  return (
    <div className="employee-list">
      {employees.length === 0 ? (
        <p>No employees added.</p>
      ) : (
        employees.map((employee) => (
          <div key={employee.id} data-testid={`employee-${employee.id}`}>
            <span>{employee.name}</span>
            <span>{employee.role}</span>
            <span>{(employee.hourlyWage / 100).toFixed(2)}</span>
            <span>{employee.maxHoursPerWeek}</span>
            <span>{employee.unavailableDays.join(', ')}</span>
            <button onClick={() => onEdit(employee)}>Edit</button>
            <button onClick={() => onDelete(employee.id)}>Delete</button>
          </div>
        ))
      )}
    </div>
  );
}