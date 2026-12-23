// bloom-deps:
import { Position } from '../types';

export function isInBounds(pos: Position): boolean {
  if (pos == null) return false;
  if (!Number.isInteger(pos.row) || !Number.isInteger(pos.col)) return false;
  return pos.row >= 0 && pos.row <= 9 && pos.col >= 0 && pos.col <= 8;
}