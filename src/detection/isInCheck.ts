// bloom-deps:
import { Board, Color } from '../types';
import { findGeneral } from './findGeneral';
import { isSquareAttacked } from './isSquareAttacked';

export function isInCheck(board: Board, color: Color): boolean {
  const opponent: Color = color === 'red' ? 'black' : 'red';
  const generalPos = findGeneral(board, color);
  return isSquareAttacked(board, generalPos, opponent);
}