// bloom-deps:
import { AppState } from '../types';

export function handleDeleteShift(shiftId: string, state: AppState): AppState {
  const shiftExists = state.shifts.some(s => s.id === shiftId);
  if (!shiftExists) {
    return state;
  }
  return {
    ...state,
    shifts: state.shifts.filter(s => s.id !== shiftId),
    assignments: state.assignments.filter(a => a.shiftId !== shiftId)
  };
}