// bloom-deps:

export function getShiftDurationHours(startTime: number, endTime: number): number {
  if (endTime > startTime) {
    return endTime - startTime;
  } else {
    return (24 - startTime) + endTime;
  }
}