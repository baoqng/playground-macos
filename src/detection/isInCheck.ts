// bloom-deps:
import { Piece, Color } from '../types';
import { findKing } from './findKing';
import { isSquareAttacked } from './isSquareAttacked';

export function isInCheck(board: (Piece | null)[][], color: Color): boolean {
  const oppositeColor = color === Color.White ? Color.Black : Color.White;
  const kingPosition = findKing(board, color);
  return isSquareAttacked(board, kingPosition.row, kingPosition.col, oppositeColor);
}