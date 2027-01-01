// bloom-deps:

export type Weekday = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';

export const WEEKDAY_ORDER = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const satisfies readonly Weekday[];

export type Role = 'cook' | 'waiter' | 'bartender';

export interface Employee {
  id: string;
  name: string;
  role: Role;
  hourlyWage: number;
  maxHoursPerWeek: number;
  unavailableDays: Weekday[];
}

export interface Shift {
  id: string;
  weekday: Weekday;
  startTime: string;
  endTime: string;
  roleNeeded: Role;
  peopleNeeded: number;
}

export interface Assignment {
  employeeId: string;
  shiftId: string;
}

export interface ValidationFailure {
  rule: 'ROLE_MISMATCH' | 'NOT_AVAILABLE' | 'OVERLAP' | 'REST_TIME' | 'MAX_HOURS' | 'MAX_DAYS';
  message: string;
}

export interface AppState {
  employees: Employee[];
  shifts: Shift[];
  assignments: Assignment[];
}

export type Action =
  | { type: 'ADD_EMPLOYEE'; employee: Employee }
  | { type: 'EDIT_EMPLOYEE'; employee: Employee }
  | { type: 'REMOVE_EMPLOYEE'; employeeId: string }
  | { type: 'ADD_SHIFT'; shift: Shift }
  | { type: 'EDIT_SHIFT'; shift: Shift }
  | { type: 'REMOVE_SHIFT'; shiftId: string }
  | { type: 'ADD_ASSIGNMENT'; assignment: Assignment }
  | { type: 'REMOVE_ASSIGNMENT'; assignment: Assignment }
  | { type: 'CLEAR_WEEK' };

export interface SuggestionEntry {
  employee: Employee;
  plannedHours: number;
}