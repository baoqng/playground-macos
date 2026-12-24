// bloom-deps:
import { Board, Color } from '../types';
import { findGeneralPosition } from './findGeneral';
import { isFlyingGeneral } from './flyingGeneral';
import { isSquareAttacked } from './isSquareAttacked';

export function isInCheck(board: Board, color: Color): boolean {
  const generalPos = findGeneralPosition(board, color);
  if (generalPos === null) {
    return false;
  }

  const opponent: Color = color === 'red' ? 'black' : 'red';

  if (isSquareAttacked(board, generalPos, opponent)) {
    return true;
  }

  if (isFlyingGeneral(board)) {
    return true;
  }

  return false;
}