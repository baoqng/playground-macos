// bloom-deps:
import { Position, Color } from '../types';

export function isInBounds(pos: Position): boolean {
  if (pos == null) {
    return false;
  }
  try {
    return pos.row >= 1 && pos.row <= 10 && pos.col >= 1 && pos.col <= 9;
  } catch (err) {
    return false;
  }
}

export function isInPalace(pos: Position, color: Color): boolean {
  if (pos == null) {
    return false;
  }
  try {
    if (color === 'red') {
      return pos.row >= 1 && pos.row <= 3 && pos.col >= 4 && pos.col <= 6;
    }
    if (color === 'black') {
      return pos.row >= 8 && pos.row <= 10 && pos.col >= 4 && pos.col <= 6;
    }
    return false;
  } catch (err) {
    return false;
  }
}