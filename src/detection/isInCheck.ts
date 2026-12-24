// bloom-deps:
import { Board, Color } from '../types';
import { findGeneralPosition } from './findGeneral';
import { isSquareAttacked } from './isSquareAttacked';
import { isFlyingGeneral } from './flyingGeneral';

export function isInCheck(board: Board, color: Color): boolean {
  const generalPos = findGeneralPosition(board, color);
  if (generalPos === null) {
    return false;
  }

  const opponentColor: Color = color === 'red' ? 'black' : 'red';

  if (isSquareAttacked(board, generalPos, opponentColor)) {
    return true;
  }

  if (isFlyingGeneral(board)) {
    return true;
  }

  return false;
}