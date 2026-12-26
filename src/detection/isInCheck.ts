// bloom-deps:
import { Board, Color } from '../types';
import { findGeneral } from './findGeneral';
import { isPositionAttacked } from './isPositionAttacked';

export function isInCheck(board: Board, color: Color): boolean {
  const genPos = findGeneral(board, color);
  if (genPos === null) {
    return false;
  }
  const opponent: Color = color === 'red' ? 'black' : 'red';
  return isPositionAttacked(board, genPos, opponent);
}