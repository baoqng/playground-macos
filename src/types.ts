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
  role: Role;
  requiredCount: number;
}

export interface Assignment {
  id: string;
  employeeId: string;
  shiftId: string;
}

export interface RuleViolation {
  rule: 'role_mismatch' | 'unavailable' | 'overlap' | 'rest_period' | 'max_hours' | 'max_days';
  message: string;
}

export interface AppState {
  employees: Employee[];
  shifts: Shift[];
  assignments: Assignment[];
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