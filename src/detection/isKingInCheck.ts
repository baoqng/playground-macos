// bloom-deps:
import { Board, Color } from '../types';
import { findKing } from './findKing';
import { isSquareAttacked } from './isSquareAttacked';

export function isKingInCheck(board: Board, color: Color): boolean {
  const oppositeColor: Color = color === 'white' ? 'black' : 'white';
  const kingPos = findKing(board, color);
  return isSquareAttacked(board, kingPos, oppositeColor);
}