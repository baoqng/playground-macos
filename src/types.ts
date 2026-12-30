// bloom-deps:

export type Weekday = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';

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

export interface ValidationFailure {
  rule: 'ROLE_MISMATCH' | 'UNAVAILABLE_DAY' | 'SHIFT_OVERLAP' | 'INSUFFICIENT_REST' | 'MAX_HOURS_EXCEEDED' | 'MAX_DAYS_EXCEEDED';
  message: string;
}

export interface AppState {
  employees: Employee[];
  shifts: Shift[];
  assignments: Assignment[];
  rosterWeekStart: Weekday;
}

export const WEEKDAY_ORDER: Weekday[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday'
];

export const POST_MIDNIGHT_CUTOFF: number = 360;