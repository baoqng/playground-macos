// bloom-deps: react@^18

import React, { useState } from 'react';
import type { Employee, Action, Weekday, Role } from '../types';
import { WEEKDAY_ORDER } from '../types';
import { generateId } from '../utils/generateId';

const ROLES: Role[] = ['cook', 'waiter', 'bartender'];

interface AddFormState {
  name: string;
  role: Role;
  hourlyWage: string;
  maxHoursPerWeek: string;
  unavailableDays: Weekday[];
}

const defaultAddForm = (): AddFormState => ({
  name: '',
  role: 'cook',
  hourlyWage: '',
  maxHoursPerWeek: '',
  unavailableDays: [],
});

interface EditFormState {
  name: string;
  role: Role;
  hourlyWage: string;
  maxHoursPerWeek: string;
  unavailableDays: Weekday[];
}

function editFormFromEmployee(employee: Employee): EditFormState {
  return {
    name: employee.name,
    role: employee.role,
    hourlyWage: String(employee.hourlyWage),
    maxHoursPerWeek: String(employee.maxHoursPerWeek),
    unavailableDays: [...employee.unavailableDays],
  };
}

export function EmployeeManager(props: { employees: Employee[]; dispatch: (action: Action) => void }): JSX.Element {
  const { employees, dispatch } = props;

  const [addForm, setAddForm] = useState<AddFormState>(defaultAddForm());
  const [editingEmployeeId, setEditingEmployeeId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<EditFormState | null>(null);

  // Add form handlers
  const handleAddChange = (field: keyof AddFormState, value: string | Weekday[]) => {
    setAddForm(prev => ({ ...prev, [field]: value }));
  };

  const handleAddDayToggle = (day: Weekday) => {
    setAddForm(prev => {
      const days = prev.unavailableDays.includes(day)
        ? prev.unavailableDays.filter(d => d !== day)
        : [...prev.unavailableDays, day];
      return { ...prev, unavailableDays: days };
    });
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const employee: Employee = {
      id: generateId(),
      name: addForm.name,
      role: addForm.role,
      hourlyWage: parseFloat(addForm.hourlyWage),
      maxHoursPerWeek: parseInt(addForm.maxHoursPerWeek, 10),
      unavailableDays: addForm.unavailableDays,
    };
    dispatch({ type: 'ADD_EMPLOYEE', employee });
    setAddForm(defaultAddForm());
  };

  // Edit handlers
  const handleEditClick = (employee: Employee) => {
    setEditingEmployeeId(employee.id);
    setEditForm(editFormFromEmployee(employee));
  };

  const handleEditCancel = () => {
    setEditingEmployeeId(null);
    setEditForm(null);
  };

  const handleEditChange = (field: keyof EditFormState, value: string | Weekday[]) => {
    setEditForm(prev => prev ? { ...prev, [field]: value } : prev);
  };

  const handleEditDayToggle = (day: Weekday) => {
    setEditForm(prev => {
      if (!prev) return prev;
      const days = prev.unavailableDays.includes(day)
        ? prev.unavailableDays.filter(d => d !== day)
        : [...prev.unavailableDays, day];
      return { ...prev, unavailableDays: days };
    });
  };

  const handleEditSave = (e: React.FormEvent, originalEmployee: Employee) => {
    e.preventDefault();
    if (!editForm) return;
    const updatedEmployee: Employee = {
      id: originalEmployee.id,
      name: editForm.name,
      role: editForm.role,
      hourlyWage: parseFloat(editForm.hourlyWage),
      maxHoursPerWeek: parseInt(editForm.maxHoursPerWeek, 10),
      unavailableDays: editForm.unavailableDays,
    };
    dispatch({ type: 'EDIT_EMPLOYEE', employee: updatedEmployee });
    setEditingEmployeeId(null);
    setEditForm(null);
  };

  const handleRemove = (employeeId: string) => {
    dispatch({ type: 'REMOVE_EMPLOYEE', employeeId });
  };

  return (
    <div>
      <section>
        <h2>Add Employee</h2>
        <form onSubmit={handleAddSubmit}>
          <div>
            <label htmlFor="add-name">Name</label>
            <input
              id="add-name"
              type="text"
              value={addForm.name}
              onChange={e => handleAddChange('name', e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="add-role">Role</label>
            <select
              id="add-role"
              value={addForm.role}
              onChange={e => handleAddChange('role', e.target.value as Role)}
            >
              {ROLES.map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="add-hourlyWage">Hourly Wage</label>
            <input
              id="add-hourlyWage"
              type="number"
              value={addForm.hourlyWage}
              onChange={e => handleAddChange('hourlyWage', e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="add-maxHoursPerWeek">Max Hours Per Week</label>
            <input
              id="add-maxHoursPerWeek"
              type="number"
              value={addForm.maxHoursPerWeek}
              onChange={e => handleAddChange('maxHoursPerWeek', e.target.value)}
            />
          </div>
          <fieldset>
            <legend>Unavailable Days</legend>
            {WEEKDAY_ORDER.map(day => (
              <label key={day}>
                <input
                  type="checkbox"
                  checked={addForm.unavailableDays.includes(day)}
                  onChange={() => handleAddDayToggle(day)}
                />
                {day}
              </label>
            ))}
          </fieldset>
          <button type="submit">Add Employee</button>
        </form>
      </section>

      <section>
        <h2>Employees</h2>
        <ul>
          {employees.map(employee => (
            <li key={employee.id}>
              {editingEmployeeId === employee.id && editForm ? (
                <form onSubmit={e => handleEditSave(e, employee)}>
                  <div>
                    <label htmlFor={`edit-name-${employee.id}`}>Name</label>
                    <input
                      id={`edit-name-${employee.id}`}
                      type="text"
                      value={editForm.name}
                      onChange={e => handleEditChange('name', e.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor={`edit-role-${employee.id}`}>Role</label>
                    <select
                      id={`edit-role-${employee.id}`}
                      value={editForm.role}
                      onChange={e => handleEditChange('role', e.target.value as Role)}
                    >
                      {ROLES.map(r => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor={`edit-hourlyWage-${employee.id}`}>Hourly Wage</label>
                    <input
                      id={`edit-hourlyWage-${employee.id}`}
                      type="number"
                      value={editForm.hourlyWage}
                      onChange={e => handleEditChange('hourlyWage', e.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor={`edit-maxHoursPerWeek-${employee.id}`}>Max Hours Per Week</label>
                    <input
                      id={`edit-maxHoursPerWeek-${employee.id}`}
                      type="number"
                      value={editForm.maxHoursPerWeek}
                      onChange={e => handleEditChange('maxHoursPerWeek', e.target.value)}
                    />
                  </div>
                  <fieldset>
                    <legend>Unavailable Days</legend>
                    {WEEKDAY_ORDER.map(day => (
                      <label key={day}>
                        <input
                          type="checkbox"
                          checked={editForm.unavailableDays.includes(day)}
                          onChange={() => handleEditDayToggle(day)}
                        />
                        {day}
                      </label>
                    ))}
                  </fieldset>
                  <button type="submit">Save</button>
                  <button type="button" onClick={handleEditCancel}>Cancel</button>
                </form>
              ) : (
                <div>
                  <span>{employee.name}</span>{' '}
                  <span>{employee.role}</span>{' '}
                  <span>{String(employee.hourlyWage)}</span>{' '}
                  <span>{employee.maxHoursPerWeek}</span>{' '}
                  <span>{employee.unavailableDays.join(', ')}</span>{' '}
                  <button
                    type="button"
                    onClick={() => handleEditClick(employee)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(employee.id)}
                  >
                    Remove
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}