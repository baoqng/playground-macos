// bloom-deps:
import { Shift } from '../types';

export function getShiftDurationMinutes(shift: Shift): number {
  if (shift.endTime > shift.startTime) {
    return shift.endTime - shift.startTime;
  } else {
    return 1440 - shift.startTime + shift.endTime;
  }
}