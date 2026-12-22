// bloom-deps:
import { Board, Color } from '../types';
import { findGeneral } from '../types';
import { isSquareAttackedBy } from './isSquareAttackedBy';

export function isInCheck(board: Board, color: Color): boolean {
  const generalPos = findGeneral(board, color);
  const opponentColor: Color = color === 'red' ? 'black' : 'red';
  return isSquareAttackedBy(board, generalPos, opponentColor);
}