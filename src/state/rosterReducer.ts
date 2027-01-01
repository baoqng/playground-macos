// bloom-deps:
import type { AppState, Action } from '../types';

export function rosterReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'ADD_EMPLOYEE':
      return {
        ...state,
        employees: [...state.employees, action.employee],
      };

    case 'EDIT_EMPLOYEE': {
      const index = state.employees.findIndex(e => e.id === action.employee.id);
      if (index === -1) return state;
      const employees = [
        ...state.employees.slice(0, index),
        action.employee,
        ...state.employees.slice(index + 1),
      ];
      return { ...state, employees };
    }

    case 'REMOVE_EMPLOYEE': {
      const employees = state.employees.filter(e => e.id !== action.employeeId);
      const assignments = state.assignments.filter(a => a.employeeId !== action.employeeId);
      return { ...state, employees, assignments };
    }

    case 'ADD_SHIFT':
      return {
        ...state,
        shifts: [...state.shifts, action.shift],
      };

    case 'EDIT_SHIFT': {
      const index = state.shifts.findIndex(s => s.id === action.shift.id);
      if (index === -1) return state;
      const shifts = [
        ...state.shifts.slice(0, index),
        action.shift,
        ...state.shifts.slice(index + 1),
      ];
      return { ...state, shifts };
    }

    case 'REMOVE_SHIFT': {
      const shifts = state.shifts.filter(s => s.id !== action.shiftId);
      const assignments = state.assignments.filter(a => a.shiftId !== action.shiftId);
      return { ...state, shifts, assignments };
    }

    case 'ADD_ASSIGNMENT':
      return {
        ...state,
        assignments: [...state.assignments, action.assignment],
      };

    case 'REMOVE_ASSIGNMENT':
      return {
        ...state,
        assignments: state.assignments.filter(
          a => !(a.employeeId === action.assignment.employeeId && a.shiftId === action.assignment.shiftId)
        ),
      };

    case 'CLEAR_WEEK':
      return {
        employees: state.employees,
        shifts: state.shifts,
        assignments: [],
      };

    default:
      return state;
  }
}