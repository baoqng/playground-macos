// bloom-deps:

const TIME_PATTERN = /^\d{2}:\d{2}$/;

export function computeShiftDurationHours(startTime: string, endTime: string): number {
  if (!TIME_PATTERN.test(startTime)) {
    throw new Error(`Invalid startTime format: "${startTime}". Expected HH:MM.`);
  }
  if (!TIME_PATTERN.test(endTime)) {
    throw new Error(`Invalid endTime format: "${endTime}". Expected HH:MM.`);
  }

  const [startHour, startMinute] = startTime.split(':').map(Number);
  const [endHour, endMinute] = endTime.split(':').map(Number);

  const startMinutes = startHour * 60 + startMinute;
  const endMinutes = endHour * 60 + endMinute;

  if (startTime === endTime) {
    return 24.0;
  }

  if (endMinutes > startMinutes) {
    return (endMinutes - startMinutes) / 60;
  } else {
    return (1440 - startMinutes + endMinutes) / 60;
  }
}