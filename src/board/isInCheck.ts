// bloom-deps:
import { Board, Color } from '../types';
import { findGeneral } from './findGeneral';
import { isSquareAttacked } from './isSquareAttacked';
import { isFlyingGeneralViolation } from './flyingGeneral';

export function isInCheck(board: Board, color: Color): boolean {
  const generalPos = findGeneral(board, color);
  if (generalPos === null) {
    return false;
  }

  const opponentColor: Color = color === 'red' ? 'black' : 'red';

  if (isSquareAttacked(board, generalPos, opponentColor)) {
    return true;
  }

  if (isFlyingGeneralViolation(board)) {
    return true;
  }

  return false;
}