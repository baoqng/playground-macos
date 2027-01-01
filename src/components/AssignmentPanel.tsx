// bloom-deps: react@^18

import React, { useState } from 'react';
import type { AppState, Action, Shift, Employee, ValidationFailure, SuggestionEntry } from '../types';
import { validateAssignment } from '../utils/validateAssignment';
import { getSuggestions } from '../utils/getSuggestions';

export function AssignmentPanel(props: { state: AppState; dispatch: (action: Action) => void }): JSX.Element {
  const { state, dispatch } = props;

  const [selectedShiftId, setSelectedShiftId] = useState<string>('');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('');
  const [validationErrors, setValidationErrors] = useState<ValidationFailure[]>([]);

  const selectedShift: Shift | undefined = state.shifts.find(s => s.id === selectedShiftId);
  const selectedEmployee: Employee | undefined = state.employees.find(e => e.id === selectedEmployeeId);

  const handleShiftChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedShiftId(e.target.value);
    if (state.employees.length > 0) {
      setSelectedEmployeeId(state.employees[0].id);
    } else {
      setSelectedEmployeeId('');
    }
  };

  const handleEmployeeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedEmployeeId(e.target.value);
  };

  const handleAssign = () => {
    if (!selectedShift || !selectedEmployee) return;

    const errors = validateAssignment(
      selectedEmployee,
      selectedShift,
      state.shifts,
      state.assignments,
      state.employees
    );

    setValidationErrors(errors);

    if (errors.length === 0) {
      dispatch({
        type: 'ADD_ASSIGNMENT',
        assignment: { employeeId: selectedEmployee.id, shiftId: selectedShift.id }
      });
    }
  };

  const handleRemove = (employeeId: string, shiftId: string) => {
    dispatch({
      type: 'REMOVE_ASSIGNMENT',
      assignment: { employeeId, shiftId }
    });
  };

  const formatShift = (shift: Shift): string => {
    return `${shift.weekday} ${shift.startTime}-${shift.endTime} ${shift.roleNeeded}`;
  };

  const currentAssignees: Employee[] = selectedShift
    ? state.assignments
        .filter(a => a.shiftId === selectedShift.id)
        .map(a => state.employees.find(e => e.id === a.employeeId))
        .filter((e): e is Employee => e !== undefined)
    : [];

  const suggestions: SuggestionEntry[] = selectedShift
    ? getSuggestions(selectedShift, state.employees, state.shifts, state.assignments)
    : [];

  const initialEmployeeId = selectedEmployeeId || (state.employees.length > 0 ? state.employees[0].id : '');

  return (
    <div>
      <div>
        <label htmlFor="shift-selector">Shift:</label>
        <select
          id="shift-selector"
          value={selectedShiftId}
          onChange={handleShiftChange}
        >
          <option value="">-- Select a shift --</option>
          {state.shifts.map(shift => (
            <option key={shift.id} value={shift.id}>
              {formatShift(shift)}
            </option>
          ))}
        </select>
      </div>

      {selectedShift && (
        <div>
          <div>
            <h3>Current Assignees</h3>
            <ul>
              {currentAssignees.map(employee => (
                <li key={employee.id}>
                  <span>{employee.name}</span>
                  <button
                    onClick={() => handleRemove(employee.id, selectedShift.id)}
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <label htmlFor="employee-selector">Employee:</label>
            <select
              id="employee-selector"
              value={selectedEmployeeId || initialEmployeeId}
              onChange={handleEmployeeChange}
            >
              {state.employees.map(employee => (
                <option key={employee.id} value={employee.id}>
                  {employee.name}
                </option>
              ))}
            </select>
            <button onClick={handleAssign}>Assign</button>
          </div>

          {validationErrors.length > 0 && (
            <div>
              <h4>Validation Errors</h4>
              <ul>
                {validationErrors.map((failure, index) => (
                  <li key={index}>
                    <span>{failure.rule}</span>: <span>{failure.message}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <h3>Suggestions</h3>
            <ul>
              {suggestions.map(entry => (
                <li key={entry.employee.id}>
                  <span>{entry.employee.name}</span>: <span>{entry.plannedHours}</span> planned hours
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}