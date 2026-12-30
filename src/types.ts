// bloom-deps:

export type Role = 'cook' | 'waiter' | 'bartender';

export type Weekday = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';

export const WEEKDAYS = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
] as const satisfies readonly Weekday[];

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
  startTime: number;
  endTime: number;
  roleNeeded: Role;
  peopleNeeded: number;
}

export interface Assignment {
  id: string;
  employeeId: string;
  shiftId: string;
}

export interface ValidationError {
  rule: 'role_mismatch' | 'unavailable_day' | 'overlap' | 'rest_period' | 'max_hours' | 'max_days';
  message: string;
}

export interface AppState {
  employees: Employee[];
  shifts: Shift[];
  assignments: Assignment[];
}