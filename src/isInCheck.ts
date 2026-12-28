// bloom-deps:
import { Board, Color } from './types';
import { findGeneral } from './findGeneral';
import { isSquareAttacked } from './isSquareAttacked';
import { isFlyingGeneral } from './isFlyingGeneral';

export function isInCheck(board: Board, color: Color): boolean {
  const generalPos = findGeneral(board, color);
  if (!generalPos) {
    return false;
  }

  const opponentColor: Color = color === 'red' ? 'black' : 'red';

  const attacked = isSquareAttacked(board, generalPos, opponentColor);
  const flyingGeneral = isFlyingGeneral(board);

  return attacked || flyingGeneral;
}