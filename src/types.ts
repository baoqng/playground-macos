// bloom-deps:

export type Role = 'cook' | 'waiter' | 'bartender';

export type WeekDay = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';

export const WEEKDAYS: WeekDay[] = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday'
];

export const WEEKDAY_ORDER: Record<WeekDay, number> = {
  monday: 0,
  tuesday: 1,
  wednesday: 2,
  thursday: 3,
  friday: 4,
  saturday: 5,
  sunday: 6
};

export interface Employee {
  id: string;
  name: string;
  role: Role;
  hourlyWage: number;
  maxHoursPerWeek: number;
  unavailableDays: WeekDay[];
}

export interface Shift {
  id: string;
  weekday: WeekDay;
  startTime: string;
  endTime: string;
  roleNeeded: Role;
  peopleNeeded: number;
}

export interface Assignment {
  id: string;
  employeeId: string;
  shiftId: string;
}

export interface ValidationError {
  rule: string;
  message: string;
}

export interface AppState {
  employees: Employee[];
  shifts: Shift[];
  assignments: Assignment[];
}