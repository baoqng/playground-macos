// bloom-deps:
import { BoardState, Color } from '../types';
import { isInCheck } from './isInCheck';
import { getAllLegalMoves } from '../moves/allLegalMoves';

export function isStalemate(state: BoardState, color: Color): boolean {
  if (isInCheck(state.board, color)) {
    return false;
  }

  const legalMoves = getAllLegalMoves(state, color);
  return legalMoves.length === 0;
}