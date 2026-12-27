// bloom-deps:
import { Board, Color } from '../types';
import { findGeneral } from './findGeneral';
import { isSquareAttacked } from './isSquareAttacked';
import { generalsAreFacing } from './generalsAreFacing';

export function isInCheck(board: Board, color: Color): boolean {
  const generalPos = findGeneral(board, color);
  if (generalPos === null) {
    return false;
  }

  const opponentColor: Color = color === 'red' ? 'black' : 'red';

  if (isSquareAttacked(board, generalPos, opponentColor)) {
    return true;
  }

  if (generalsAreFacing(board)) {
    return true;
  }

  return false;
}