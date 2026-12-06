// bloom-deps:

export function isThreefoldRepetition(positionHistory: string[]): boolean {
  if (positionHistory === null || positionHistory === undefined) {
    throw new TypeError('positionHistory must not be null or undefined');
  }

  if (!Array.isArray(positionHistory)) {
    throw new TypeError('positionHistory must be an array');
  }

  if (positionHistory.length === 0) {
    throw new Error('positionHistory must not be empty');
  }

  const currentPosition = positionHistory[positionHistory.length - 1];

  let count = 0;
  for (let i = 0; i < positionHistory.length; i++) {
    if (positionHistory[i] === currentPosition) {
      count++;
    }
  }

  return count >= 3;
}