// bloom-deps:
import { AppState } from '../types';

export function handleRemoveAssignment(assignmentId: string, state: AppState): AppState {
  return {
    ...state,
    assignments: state.assignments.filter(a => a.id !== assignmentId),
  };
}