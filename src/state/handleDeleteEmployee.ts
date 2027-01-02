// bloom-deps:
import { AppState } from '../types';

export function handleDeleteEmployee(employeeId: string, state: AppState): AppState {
  return {
    ...state,
    employees: state.employees.filter(e => e.id !== employeeId),
    assignments: state.assignments.filter(a => a.employeeId !== employeeId),
  };
}