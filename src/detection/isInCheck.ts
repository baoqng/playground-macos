// bloom-deps:
import { Piece, Color } from '../types';
import { findGeneralPosition } from './findGeneral';
import { isSquareAttackedBy } from './isSquareAttacked';

export function isInCheck(board: (Piece | null)[][], color: Color): boolean {
  const generalPos = findGeneralPosition(board, color);
  if (generalPos === null) {
    return false;
  }
  const oppositeColor: Color = color === 'red' ? 'black' : 'red';
  return isSquareAttackedBy(board, generalPos, oppositeColor);
}