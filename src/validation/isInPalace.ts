// bloom-deps:
import type { Position, Color } from '../types';

export function isInPalace(pos: Position | null | undefined, color: Color): boolean {
  if (pos == null) {
    return false;
  }

  if (color === 'red') {
    return pos.row >= 7 && pos.row <= 9 && pos.col >= 3 && pos.col <= 5;
  }

  if (color === 'black') {
    return pos.row >= 0 && pos.row <= 2 && pos.col >= 3 && pos.col <= 5;
  }

  return false;
}