// bloom-deps:
import { Shift, ValidationError } from '../types';
import { getShiftAbsoluteInterval } from '../utils/getShiftAbsoluteInterval';

export function checkRestPeriod(newShift: Shift, existingShifts: Shift[]): ValidationError | null {
  const newInterval = getShiftAbsoluteInterval(newShift);
  const newEntry = { start: newInterval.start, end: newInterval.end, isNew: true as const };

  const existingEntries = existingShifts.map(shift => {
    const interval = getShiftAbsoluteInterval(shift);
    return { start: interval.start, end: interval.end, isNew: false as const };
  });

  const sorted = [newEntry, ...existingEntries].sort((a, b) => {
    if (a.start !== b.start) return a.start - b.start;
    return a.end - b.end;
  });

  for (let i = 0; i < sorted.length - 1; i++) {
    const gap = sorted[i + 1].start - sorted[i].end;
    if (gap < 660) {
      if (sorted[i].isNew === true || sorted[i + 1].isNew === true) {
        return { rule: 'REST_PERIOD', message: 'Less than 11 hours rest between shifts' };
      }
    }
  }

  return null;
}