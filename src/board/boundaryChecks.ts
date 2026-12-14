// bloom-deps:
import { Position, Color } from '../types';

export function isInPalace(pos: Position, color: Color): boolean {
  if (color === Color.RED) {
    return pos.row >= 7 && pos.row <= 9 && pos.col >= 3 && pos.col <= 5;
  }
  if (color === Color.BLACK) {
    return pos.row >= 0 && pos.row <= 2 && pos.col >= 3 && pos.col <= 5;
  }
  return false;
}

export function isOnOwnSide(pos: Position, color: Color): boolean {
  if (color === Color.RED) {
    return pos.row >= 5 && pos.row <= 9;
  }
  if (color === Color.BLACK) {
    return pos.row >= 0 && pos.row <= 4;
  }
  return false;
}