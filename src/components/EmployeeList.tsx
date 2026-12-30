// bloom-deps: react@^18
import React from 'react';
import { Employee } from '../types';

export function EmployeeList(props: {
  employees: Employee[];
  onDelete: (employeeId: string) => void;
  onEdit: (employee: Employee) => void;
}): JSX.Element {
  const { employees, onDelete, onEdit } = props;

  if (employees.length === 0) {
    return <div>No employees added</div>;
  }

  return (
    <table>
      <thead>
        <tr>
          <th>Name</th>
          <th>Role</th>
          <th>Hourly Wage</th>
          <th>Max Hours/Week</th>
          <th>Unavailable Days</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {employees.map((employee) => (
          <tr key={employee.id}>
            <td>{employee.name}</td>
            <td>{employee.role}</td>
            <td>{employee.hourlyWage}</td>
            <td>{employee.maxHoursPerWeek}</td>
            <td>{employee.unavailableDays.join(', ')}</td>
            <td>
              <button
                data-testid={`edit-employee-${employee.id}`}
                onClick={() => onEdit(employee)}
              >
                Edit
              </button>
              <button
                data-testid={`delete-employee-${employee.id}`}
                onClick={() => onDelete(employee.id)}
              >
                Delete
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}