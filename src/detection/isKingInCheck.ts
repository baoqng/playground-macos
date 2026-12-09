// bloom-deps:
import { Board, PieceColor } from '../types';
import { findKingPosition } from './findKingPosition';
import { isSquareAttacked } from './isSquareAttacked';
import { getOpponentColor } from '../utils/getOpponentColor';

export function isKingInCheck(board: Board, color: PieceColor): boolean {
  const kingPosition = findKingPosition(board, color);
  const opponentColor = getOpponentColor(color);
  return isSquareAttacked(board, kingPosition, opponentColor);
}