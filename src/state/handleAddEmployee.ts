// bloom-deps:
import { AppState, Employee } from '../types';
import { generateId } from '../utils/generateId';

export function handleAddEmployee(data: Omit<Employee, 'id'>, state: AppState): AppState {
  const newEmployee: Employee = { ...data, id: generateId() };
  return { ...state, employees: [...state.employees, newEmployee] };
}