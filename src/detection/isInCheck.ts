// bloom-deps:
import { Piece, Color } from '../types';
import { findKing } from '../board/findKing';
import { isSquareAttacked } from './isSquareAttacked';

export function isInCheck(board: (Piece | null)[][], color: Color): boolean {
  const oppositeColor = color === Color.White ? Color.Black : Color.White;
  const kingSquare = findKing(board, color);
  return isSquareAttacked(board, kingSquare, oppositeColor);
}