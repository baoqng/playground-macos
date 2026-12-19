// bloom-deps:
import { Board, Color } from './types';
import { findGeneral } from './findGeneral';
import { isSquareAttacked } from './isSquareAttacked';

export function isInCheck(board: Board, color: Color): boolean {
  const generalPos = findGeneral(board, color);
  if (generalPos === null) {
    return false;
  }
  const opponent: Color = color === 'red' ? 'black' : 'red';
  return isSquareAttacked(board, generalPos, opponent);
}