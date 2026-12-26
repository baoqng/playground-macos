// bloom-deps:
import { Piece, Color } from '../types';
import { findGeneralPosition } from './findGeneral';
import { isSquareAttacked } from './isSquareAttacked';

export function isInCheck(board: (Piece | null)[][], color: Color): boolean {
  const generalPos = findGeneralPosition(board, color);
  if (!generalPos) {
    return false;
  }
  const opponentColor: Color = color === 'red' ? 'black' : 'red';
  return isSquareAttacked(board, generalPos, opponentColor);
}