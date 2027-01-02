// bloom-deps: react@^18

import React, { useState } from 'react';
import type { AppState, ValidationError, Employee, Shift } from '../types';
import { suggestEmployees } from '../suggestions/suggestEmployees';


export function AssignmentPanel(props: {
  state: AppState;
  onAssign: (employeeId: string, shiftId: string) => { success: boolean; errors: ValidationError[] };
}): JSX.Element {
  const [selectedShiftId, setSelectedShiftId] = useState<string>('');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('');
  const [errors, setErrors] = useState<ValidationError[]>([]);

  const selectedShift: Shift | undefined = props.state.shifts.find(
    (s) => s.id === selectedShiftId
  );

  const suggestions: Employee[] = selectedShift
    ? suggestEmployees(selectedShift, props.state)
    : [];

  const handleShiftChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedShiftId(e.target.value);
    const allEmployees = props.state.employees;
    if (allEmployees.length > 0) {
      setSelectedEmployeeId(allEmployees[0].id);
    } else {
      setSelectedEmployeeId('');
    }
  };

  const handleEmployeeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedEmployeeId(e.target.value);
  };

  const handleAssignSuggestion = (employeeId: string) => {
    if (!selectedShift) return;
    const result = props.onAssign(employeeId, selectedShift.id);
    if (result.success) {
      setErrors([]);
    } else {
      setErrors(result.errors);
    }
  };

  const handleAssignManual = () => {
    if (!selectedShift || !selectedEmployeeId) return;
    const result = props.onAssign(selectedEmployeeId, selectedShift.id);
    if (result.success) {
      setErrors([]);
    } else {
      setErrors(result.errors);
    }
  };

  const formatShiftLabel = (shift: Shift): string => {
    return `${shift.weekday} ${shift.startTime}\u2013${shift.endTime} (${shift.roleNeeded})`;
  };

  return (
    <div>
      <div>
        <select value={selectedShiftId} onChange={handleShiftChange}>
          <option value="">-- Select a shift --</option>
          {props.state.shifts.map((shift) => (
            <option key={shift.id} value={shift.id}>
              {formatShiftLabel(shift)}
            </option>
          ))}
        </select>
      </div>

      {selectedShift && (
        <div>
          <div>
            <h3>Suggestions</h3>
            <ul>
              {suggestions.map((employee) => (
                <li key={employee.id}>
                  <span>{employee.name}</span>
                  <button onClick={() => handleAssignSuggestion(employee.id)}>
                    Assign
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3>Manual Assignment</h3>
            <select
              value={selectedEmployeeId}
              onChange={handleEmployeeChange}
            >
              {props.state.employees.map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.name}
                </option>
              ))}
            </select>
            <button onClick={handleAssignManual}>Assign</button>
          </div>

          {errors.length > 0 && (
            <ul style={{ color: 'red' }}>
              {errors.map((error, index) => (
                <li key={index}>
                  {`[${error.rule}]: ${error.message}`}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}