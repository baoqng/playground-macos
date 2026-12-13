// bloom-deps:
import { Position, Color } from '../types';

export function isInPalace(pos: Position | null | undefined, color: Color): boolean {
  if (pos == null) {
    return false;
  }

  const { row, col } = pos;

  if (col < 4 || col > 6) {
    return false;
  }

  if (color === 'red') {
    return row >= 8 && row <= 10;
  }

  if (color === 'black') {
    return row >= 1 && row <= 3;
  }

  return false;
}