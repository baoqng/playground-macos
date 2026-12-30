// bloom-deps:
import { Employee, Shift, ValidationError } from '../types';

export function checkRoleMatch(employee: Employee, shift: Shift): ValidationError | null {
  if (employee.role !== shift.roleNeeded) {
    return {
      rule: 'role_mismatch',
      message: `Employee role '${employee.role}' does not match shift role '${shift.roleNeeded}'`,
    };
  }
  return null;
}