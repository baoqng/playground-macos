// bloom-deps:
import { Position } from '../types';

export function isInBounds(pos: Position): boolean {
  return pos.row >= 0 && pos.row <= 7 && pos.col >= 0 && pos.col <= 7;
}