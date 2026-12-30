// bloom-deps:
export function getShiftDuration(startTime: number, endTime: number): number {
  if (endTime === startTime) {
    return 24;
  }
  if (endTime > startTime) {
    return endTime - startTime;
  }
  return (24 - startTime) + endTime;
}