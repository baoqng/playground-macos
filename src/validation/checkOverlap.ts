// bloom-deps:
import { Employee, Shift, ValidationError } from '../types';
import { shiftsOverlap } from './shiftsOverlap';

export function checkOverlap(employee: Employee, newShift: Shift, existingShifts: Shift[]): ValidationError | null {
  for (const existingShift of existingShifts) {
    if (shiftsOverlap(existingShift, newShift)) {
      return { rule: 'overlap', message: 'Shift overlaps with an existing assignment' };
    }
  }
  return null;
}