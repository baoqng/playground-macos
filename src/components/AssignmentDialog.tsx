// bloom-deps: react@^18

import React, { useState } from 'react';
import { Shift, Employee, Assignment, RuleViolation } from '../types';
import { getSuggestions } from '../suggestions/getSuggestions';
import { getTotalPlannedMinutes } from '../utils/getTotalPlannedMinutes';
import { validateAssignment } from '../validation/validateAssignment';

function formatTime(minutes: number): string {
  return Math.floor(minutes / 60).toString().padStart(2, '0') + ':' + (minutes % 60).toString().padStart(2, '0');
}

export function AssignmentDialog(props: {
  shift: Shift;
  employees: Employee[];
  assignments: Assignment[];
  shifts: Shift[];
  onAssign: (assignment: Assignment) => void;
  onClose: () => void;
}): JSX.Element {
  const { shift, employees, assignments, shifts, onAssign, onClose } = props;

  const [internalAssignments, setInternalAssignments] = useState<Assignment[]>(assignments);
  const [violations, setViolations] = useState<RuleViolation[] | null>(null);

  const suggestions = getSuggestions(shift, employees, assignments, shifts);

  const startFormatted = formatTime(shift.startTime);
  const endFormatted = formatTime(shift.endTime);
  const requiredCount = Math.floor(shift.requiredCount);

  const handleAssign = (employee: Employee) => {
    const result = validateAssignment(employee, shift, internalAssignments, shifts);
    if (result.length === 0) {
      const newAssignment: Assignment = {
        id: crypto.randomUUID(),
        employeeId: employee.id,
        shiftId: shift.id,
      };
      setInternalAssignments(prev => [...prev, newAssignment]);
      setViolations(null);
      onAssign(newAssignment);
    } else {
      setViolations(result);
    }
  };

  return (
    <div data-testid="assignment-dialog">
      <header>
        {shift.weekday} {startFormatted}–{endFormatted} ({shift.role}), needs {requiredCount}
      </header>
      <section>
        {suggestions.map(employee => {
          const plannedMinutes = getTotalPlannedMinutes(employee.id, assignments, shifts);
          const plannedHours = (plannedMinutes / 60).toFixed(1) + 'h';
          return (
            <div key={employee.id}>
              <span>{employee.name}</span>
              <span>{plannedHours}</span>
              <button
                data-testid={`assign-${employee.id}`}
                onClick={() => handleAssign(employee)}
              >
                Assign
              </button>
            </div>
          );
        })}
      </section>
      {violations !== null && violations.length > 0 && (
        <ul data-testid="violation-list">
          {violations.map((v, i) => (
            <li key={i}>{v.message}</li>
          ))}
        </ul>
      )}
      <button onClick={onClose}>Close</button>
    </div>
  );
}