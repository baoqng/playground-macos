// bloom-deps: react@^18

import React, { useState, useMemo } from 'react';
import { Employee, Shift, Assignment, ValidationError } from '../types';
import { generateId } from '../utils/generateId';
import { validateAssignment } from '../validation/validateAssignment';
import { getSuggestions } from '../suggestions/getSuggestions';

export function AssignmentPanel(props: {
  employees: Employee[];
  shifts: Shift[];
  assignments: Assignment[];
  onAssign: (assignment: Assignment) => void;
  onUnassign: (assignmentId: string) => void;
}): JSX.Element {
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('');
  const [selectedShiftId, setSelectedShiftId] = useState<string>('');
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);

  const selectedShift = useMemo(
    () => props.shifts.find((s) => s.id === selectedShiftId) ?? null,
    [selectedShiftId, props.shifts]
  );

  const suggestions = useMemo(() => {
    if (!selectedShift) return [];
    return getSuggestions(selectedShift, props.employees, props.shifts, props.assignments);
  }, [selectedShift, props.employees, props.shifts, props.assignments]);

  function computeTotalHours(employeeId: string): number {
    let total = 0;
    for (const assignment of props.assignments) {
      if (assignment.employeeId === employeeId) {
        const shift = props.shifts.find((s) => s.id === assignment.shiftId);
        if (shift) {
          const duration =
            shift.endTime > shift.startTime
              ? shift.endTime - shift.startTime
              : 24 - shift.startTime + shift.endTime;
          total += duration;
        }
      }
    }
    return total;
  }

  function handleAssign() {
    if (!selectedEmployeeId || !selectedShiftId) return;

    const employee = props.employees.find((e) => e.id === selectedEmployeeId);
    const shift = props.shifts.find((s) => s.id === selectedShiftId);

    if (!employee || !shift) return;

    const errors = validateAssignment(employee, shift, props.shifts, props.assignments);

    if (errors.length > 0) {
      setValidationErrors(errors);
      return;
    }

    setValidationErrors([]);
    props.onAssign({
      id: generateId(),
      employeeId: selectedEmployeeId,
      shiftId: selectedShiftId,
    });
  }

  return (
    <div>
      <div>
        <select
          data-testid="select-employee"
          value={selectedEmployeeId}
          onChange={(e) => {
            setSelectedEmployeeId(e.target.value);
            setValidationErrors([]);
          }}
        >
          <option value="">-- select employee --</option>
          {props.employees.map((employee) => (
            <option key={employee.id} value={employee.id}>
              {employee.name}
            </option>
          ))}
        </select>

        <select
          data-testid="select-shift"
          value={selectedShiftId}
          onChange={(e) => {
            setSelectedShiftId(e.target.value);
            setValidationErrors([]);
          }}
        >
          <option value="">-- select shift --</option>
          {props.shifts.map((shift) => (
            <option key={shift.id} value={shift.id}>
              {`${shift.weekday} ${shift.startTime}–${shift.endTime} ${shift.roleNeeded}`}
            </option>
          ))}
        </select>

        <button data-testid="btn-assign" onClick={handleAssign}>
          Assign
        </button>
      </div>

      {validationErrors.length > 0 && (
        <ul data-testid="validation-errors">
          {validationErrors.map((error, index) => (
            <li key={index}>
              <span>{error.rule}</span>: <span>{error.message}</span>
            </li>
          ))}
        </ul>
      )}

      {suggestions.length > 0 && (
        <ul data-testid="suggestions-list">
          {suggestions.map((employee) => {
            const totalHours = computeTotalHours(employee.id);
            return (
              <li key={employee.id}>
                <span>{employee.name}</span>
                <span> ({totalHours}h planned)</span>
              </li>
            );
          })}
        </ul>
      )}

      <div>
        <h3>Current Assignments</h3>
        <ul>
          {props.assignments.map((assignment) => {
            const employee = props.employees.find((e) => e.id === assignment.employeeId);
            const shift = props.shifts.find((s) => s.id === assignment.shiftId);
            return (
              <li key={assignment.id}>
                <span>{employee ? employee.name : assignment.employeeId}</span>
                {shift && (
                  <span>
                    {' — '}
                    {`${shift.weekday} ${shift.startTime}–${shift.endTime} ${shift.roleNeeded}`}
                  </span>
                )}
                <button
                  data-testid={`btn-unassign-${assignment.id}`}
                  onClick={() => props.onUnassign(assignment.id)}
                >
                  Unassign
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}