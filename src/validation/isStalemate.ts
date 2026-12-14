// bloom-deps:
import { Board, Color } from '../types';
import { isInCheck } from './isInCheck';
import { getAllLegalMoves } from './getAllLegalMoves';

export function isStalemate(board: Board, color: Color): boolean {
  if (isInCheck(board, color)) {
    return false;
  }

  const legalMoves = getAllLegalMoves(board, color);

  return legalMoves.length === 0;
}