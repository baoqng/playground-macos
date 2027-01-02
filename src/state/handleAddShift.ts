// bloom-deps:
import { AppState, Shift } from '../types';
import { generateId } from '../utils/generateId';

export function handleAddShift(data: Omit<Shift, 'id'>, state: AppState): AppState {
  const newShift: Shift = { ...data, id: generateId() };
  return { ...state, shifts: [...state.shifts, newShift] };
}