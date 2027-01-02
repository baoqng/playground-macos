// bloom-deps:
export function computeShiftDurationHours(startTime: string, endTime: string): number {
  const [sH, sM] = startTime.split(':').map(Number);
  const [eH, eM] = endTime.split(':').map(Number);

  const startMins = sH * 60 + sM;
  const endMins = eH * 60 + eM;

  if (endMins === startMins) {
    return 0;
  }

  if (endMins > startMins) {
    return (endMins - startMins) / 60;
  }

  return (1440 - startMins + endMins) / 60;
}