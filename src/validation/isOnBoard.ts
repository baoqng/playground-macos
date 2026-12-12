// bloom-deps:
import { Position } from '../types';

export function isOnBoard(pos: Position | null | undefined): boolean {
  if (pos == null) return false;
  return pos.row >= 0 && pos.row <= 9 && pos.col >= 0 && pos.col <= 8;
}