// bloom-deps:
import { BoardGrid, Color } from '../types';
import { findGeneral } from './findGeneral';
import { isSquareAttacked } from './isSquareAttacked';

export function isInCheck(board: BoardGrid, color: Color): boolean {
  const generalPosition = findGeneral(board, color);

  if (generalPosition === null) {
    return false;
  }

  const opponent: Color = color === 'red' ? 'black' : 'red';

  return isSquareAttacked(board, generalPosition, opponent);
}