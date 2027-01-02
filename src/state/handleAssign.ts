// bloom-deps:
import { AppState, Assignment, ValidationError } from '../types';
import { validateAssignment } from '../validation/validateAssignment';
import { getEmployeeShifts } from '../utils/getEmployeeShifts';
import { generateId } from '../utils/generateId';

export function handleAssign(
  employeeId: string,
  shiftId: string,
  state: AppState
): { newState: AppState; success: boolean; errors: ValidationError[] } {
  const employee = state.employees.find(e => e.id === employeeId);
  if (!employee) {
    return {
      newState: state,
      success: false,
      errors: [{ rule: 'ROLE_MISMATCH', message: 'Employee not found' }]
    };
  }

  const shift = state.shifts.find(s => s.id === shiftId);
  if (!shift) {
    return {
      newState: state,
      success: false,
      errors: [{ rule: 'ROLE_MISMATCH', message: 'Shift not found' }]
    };
  }

  const alreadyAssigned = state.assignments.some(
    a => a.employeeId === employeeId && a.shiftId === shiftId
  );
  if (alreadyAssigned) {
    return {
      newState: state,
      success: false,
      errors: [{ rule: 'SHIFT_OVERLAP', message: 'Employee is already assigned to this shift' }]
    };
  }

  const existingShifts = getEmployeeShifts(employeeId, state.assignments, state.shifts);

  const errors = validateAssignment(employee, shift, existingShifts);

  if (errors.length > 0) {
    return {
      newState: state,
      success: false,
      errors
    };
  }

  const newAssignment: Assignment = {
    id: generateId(),
    employeeId,
    shiftId
  };

  return {
    newState: {
      ...state,
      assignments: [...state.assignments, newAssignment]
    },
    success: true,
    errors: []
  };
}