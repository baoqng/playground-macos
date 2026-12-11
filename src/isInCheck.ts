// bloom-deps:
import { Board, Color } from './types';
import { findGeneral } from './findGeneral';
import { isPositionUnderAttack } from './isPositionUnderAttack';

export function isInCheck(board: Board, color: Color): boolean {
  const generalPos = findGeneral(board, color);
  const opponentColor = color === Color.RED ? Color.BLACK : Color.RED;
  return isPositionUnderAttack(board, generalPos, opponentColor);
}