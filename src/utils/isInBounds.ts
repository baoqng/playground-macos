// bloom-deps:

export function isInBounds(row: number, col: number): boolean {
  return row >= 0 && row <= 7 && col >= 0 && col <= 7 &&
    isFinite(row) && isFinite(col) &&
    !isNaN(row) && !isNaN(col);
}