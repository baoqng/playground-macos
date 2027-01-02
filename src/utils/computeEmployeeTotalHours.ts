// bloom-deps:
import { Shift } from '../types';
import { computeShiftDurationHours } from './computeShiftDurationHours';

export function computeEmployeeTotalHours(assignedShifts: Shift[]): number {
  return assignedShifts.reduce((total, shift) => {
    return total + computeShiftDurationHours(shift.startTime, shift.endTime);
  }, 0);
}