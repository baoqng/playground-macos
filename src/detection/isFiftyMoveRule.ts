export function isFiftyMoveRule(halfMoveClock: number): boolean {
  if (typeof halfMoveClock !== 'number' || Number.isNaN(halfMoveClock) || !Number.isFinite(halfMoveClock)) {
    throw new TypeError('halfMoveClock must be a number');
  }
  if (halfMoveClock < 0) {
    throw new RangeError('halfMoveClock must be a non-negative integer');
  }
  return halfMoveClock >= 100;
}