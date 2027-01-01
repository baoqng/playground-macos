// bloom-deps:

type Role = 'cook' | 'waiter' | 'bartender';

type Weekday = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';

const WEEKDAYS: Weekday[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

interface Employee {
  id: string;
  name: string;
  role: Role;
  hourlyWage: number;
  maxHoursPerWeek: number;
  unavailableDays: Weekday[];
}

interface Shift {
  id: string;
  weekday: Weekday;
  startTime: string;
  endTime: string;
  role: Role;
  requiredCount: number;
}

interface Assignment {
  id: string;
  employeeId: string;
  shiftId: string;
}

type RuleViolation =
  | 'ROLE_MISMATCH'
  | 'NOT_AVAILABLE'
  | 'SHIFT_OVERLAP'
  | 'INSUFFICIENT_REST'
  | 'MAX_HOURS_EXCEEDED'
  | 'MAX_DAYS_EXCEEDED';

interface AppState {
  employees: Employee[];
  shifts: Shift[];
  assignments: Assignment[];
}

export type { Role, Weekday, Employee, Shift, Assignment, RuleViolation, AppState };
export { WEEKDAYS };