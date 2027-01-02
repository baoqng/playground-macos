// bloom-deps:
import { AppState } from '../types';

export function handleClearWeek(state: AppState): AppState {
  return { ...state, assignments: [] };
}