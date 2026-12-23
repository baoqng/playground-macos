// bloom-deps:
import { Board, Color } from '../types';
import { findGeneralPosition } from './findGeneral';
import { isSquareAttacked } from './isSquareAttacked';

export function isInCheck(board: Board, color: Color): boolean {
  const generalPos = findGeneralPosition(board, color);
  if (generalPos === null) {
    return false;
  }
  const opponent: Color = color === 'red' ? 'black' : 'red';
  return isSquareAttacked(board, generalPos, opponent);
}