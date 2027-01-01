// bloom-deps: react@^18

import React from 'react';
import type { AppState } from '../types';
import { getSuggestions } from '../utils/getSuggestions';
import { validateAssignment } from '../utils/validateAssignment';
import { getEmployeeWeeklyHours } from '../utils/getEmployeeWeeklyHours';

export function AssignmentPanel(props: {
  selectedShiftId: string | null;
  state: AppState;
  onAssign: (employeeId: string, shiftId: string) => void;
  onUnassign: (assignmentId: string) => void;
}): JSX.Element {
  const { selectedShiftId, state, onAssign, onUnassign } = props;

  if (selectedShiftId === null) {
    return (
      <div className="assignment-panel">
        Select a shift to manage assignments
      </div>
    );
  }

  const shift = state.shifts.find(s => s.id === selectedShiftId);

  if (!shift) {
    return (
      <div className="assignment-panel">
        Select a shift to manage assignments
      </div>
    );
  }

  const assignedAssignments = state.assignments.filter(
    a => a.shiftId === selectedShiftId
  );

  const assignedEmployeeIds = new Set(assignedAssignments.map(a => a.employeeId));

  const suggestions = getSuggestions(selectedShiftId, state);
  const suggestedEmployeeIds = new Set(suggestions.map(e => e.id));

  const allEmployeesSection = state.employees
    .filter(e => !assignedEmployeeIds.has(e.id) && !suggestedEmployeeIds.has(e.id))
    .map(e => {
      let violations: string[] = [];
      try {
        violations = validateAssignment(e.id, selectedShiftId, state);
      } catch {
        violations = [];
      }
      return { employee: e, violations };
    })
    .filter(({ violations }) => violations.length > 0);

  const timeRange = shift.startTime + '\u2013' + shift.endTime;

  return (
    <div className="assignment-panel">
      <div className="shift-details">
        <span>{shift.weekday}</span>
        <span>{timeRange}</span>
        <span>{shift.role}</span>
      </div>

      <div className="assigned-section">
        {assignedAssignments.map(assignment => {
          const employee = state.employees.find(e => e.id === assignment.employeeId);
          return (
            <div
              key={assignment.id}
              data-testid={'assigned-' + assignment.id}
              onClick={() => onUnassign(assignment.id)}
            >
              {employee ? employee.name : assignment.employeeId}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onUnassign(assignment.id);
                }}
              >
                Unassign
              </button>
            </div>
          );
        })}
      </div>

      <div className="suggestions-section">
        <h3>Suggestions</h3>
        {suggestions.map(employee => {
          const hours = getEmployeeWeeklyHours(employee.id, state.assignments, state.shifts);
          return (
            <div
              key={employee.id}
              data-testid={'suggest-' + employee.id}
              onClick={() => onAssign(employee.id, selectedShiftId)}
            >
              <span>{employee.name}</span>
              <span>{hours.toFixed(2) + ' hrs'}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onAssign(employee.id, selectedShiftId);
                }}
              >
                Assign
              </button>
            </div>
          );
        })}
      </div>

      <div className="all-employees-section">
        <h3>All Employees</h3>
        {allEmployeesSection.map(({ employee, violations }) => (
          <div key={employee.id}>
            <span>{employee.name}</span>
            <ul>
              {violations.map((v, i) => (
                <li key={i} className="violation">{v}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}