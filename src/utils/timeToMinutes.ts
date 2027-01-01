// bloom-deps:

export function timeToMinutes(time: string): number {
  if (!/^\d{2}:\d{2}$/.test(time)) {
    throw new Error(`Invalid time format: "${time}". Expected 'HH:MM'.`);
  }

  const hours = parseInt(time.slice(0, 2), 10);
  const minutes = parseInt(time.slice(3, 5), 10);

  if (hours < 0 || hours > 23) {
    throw new Error(`Invalid hours component: ${hours}. Must be in range [0, 23].`);
  }

  if (minutes < 0 || minutes > 59) {
    throw new Error(`Invalid minutes component: ${minutes}. Must be in range [0, 59].`);
  }

  return hours * 60 + minutes;
}