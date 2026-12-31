// bloom-deps: react@^18

import React, { useState, useEffect } from 'react';
import { Employee, Shift, Assignment, WEEKDAY_ORDER } from '../types';
import { validateAssignment } from '../validation/validateAssignment';
import { getSuggestions } from '../suggestions/getSuggestions';

export function AssignmentPanel(props: {
  employees: Employee[];
  shifts: Shift[];
  assignments: Assignment[];
  onAssign: (assignment: Assignment) => void;
  onRemoveAssignment: (assignment: Assignment) => void;
}): JSX.Element {
  const [selectedShift, setSelectedShift] = useState<Shift | null>(null);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('');
  const [violations, setViolations] = useState<string[]>([]);
  const [suggestions, setSuggestions] = useState<Employee[]>([]);

  useEffect(() => {
    if (selectedShift !== null) {
      const suggested = getSuggestions(selectedShift, props.employees, props.shifts, props.assignments);
      setSuggestions(suggested);
    }
  }, [props.assignments, props.employees, props.shifts, selectedShift]);

  const handleShiftChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const shiftId = e.target.value;
    if (shiftId === '') {
      setSelectedShift(null);
      setSuggestions([]);
    } else {
      const shift = props.shifts.find(s => s.id === shiftId) ?? null;
      setSelectedShift(shift);
      if (shift !== null) {
        const suggested = getSuggestions(shift, props.employees, props.shifts, props.assignments);
        setSuggestions(suggested);
      } else {
        setSuggestions([]);
      }
    }
  };

  const handleEmployeeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedEmployeeId(e.target.value);
  };

  const handleAssign = () => {
    if (selectedShift === null || selectedEmployeeId === '') return;

    const selectedEmployee = props.employees.find(emp => emp.id === selectedEmployeeId);
    if (!selectedEmployee) return;

    const ruleViolations = validateAssignment(
      selectedEmployee,
      selectedShift,
      props.shifts,
      props.assignments,
      props.employees
    );

    if (ruleViolations.length === 0) {
      props.onAssign({ employeeId: selectedEmployee.id, shiftId: selectedShift.id });
      setSelectedEmployeeId('');
      setViolations([]);
    } else {
      setViolations(ruleViolations.map(v => v.message));
    }
  };

  const handleRemove = (assignment: Assignment) => {
    props.onRemoveAssignment(assignment);
  };

  const shiftLabel = (shift: Shift): string => {
    return `${shift.weekday} ${String(shift.startTime).padStart(2, '0')}:00-${String(shift.endTime).padStart(2, '0')}:00 (${shift.role})`;
  };

  const currentAssignments = selectedShift !== null
    ? props.assignments.filter(a => {
        if (a.shiftId !== selectedShift.id) return false;
        return props.employees.some(emp => emp.id === a.employeeId);
      })
    : [];

  const isAssignDisabled = selectedShift === null || selectedEmployeeId === '';

  return (
    <div>
      <select
        data-testid="select-shift"
        value={selectedShift ? selectedShift.id : ''}
        onChange={handleShiftChange}
      >
        <option value="">-- Select a shift --</option>
        {props.shifts.map(shift => (
          <option key={shift.id} value={shift.id}>
            {shiftLabel(shift)}
          </option>
        ))}
      </select>

      <select
        data-testid="select-employee"
        value={selectedEmployeeId}
        onChange={handleEmployeeChange}
      >
        <option value="">-- Select an employee --</option>
        {props.employees.map(emp => (
          <option key={emp.id} value={emp.id}>
            {emp.name} ({emp.role})
          </option>
        ))}
      </select>

      <button
        data-testid="btn-assign"
        disabled={isAssignDisabled}
        onClick={handleAssign}
      >
        Assign
      </button>

      <ul data-testid="violations">
        {violations.map((msg, idx) => (
          <li key={idx}>{msg}</li>
        ))}
      </ul>

      <ul data-testid="suggestions">
        {suggestions.map(emp => (
          <li key={emp.id}>{emp.name}</li>
        ))}
      </ul>

      <ul data-testid="current-assignments">
        {currentAssignments.map(assignment => {
          const employee = props.employees.find(emp => emp.id === assignment.employeeId);
          if (!employee) return null;
          return (
            <li key={`${assignment.employeeId}-${assignment.shiftId}`}>
              {employee.name}
              <button
                data-testid={`btn-remove-${assignment.employeeId}`}
                onClick={() => handleRemove(assignment)}
              >
                Remove
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}