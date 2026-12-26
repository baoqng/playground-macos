// bloom-deps:
import { Board, Color } from '../types';
import { isInCheck } from './isInCheck';
import { getAllLegalMoves } from '../moves/getAllLegalMoves';

export function detectGameEnd(
  board: Board,
  activeColor: Color
): { isCheckmate: boolean; isStalemate: boolean; isCheck: boolean; winner: Color | null } {
  const inCheck = isInCheck(board, activeColor);
  const legalMoves = getAllLegalMoves(board, activeColor);

  if (legalMoves.length === 0 && inCheck) {
    const winner: Color = activeColor === 'red' ? 'black' : 'red';
    return { isCheckmate: true, isStalemate: false, isCheck: true, winner };
  }

  if (legalMoves.length === 0 && !inCheck) {
    return { isCheckmate: false, isStalemate: true, isCheck: false, winner: null };
  }

  if (legalMoves.length > 0 && inCheck) {
    return { isCheckmate: false, isStalemate: false, isCheck: true, winner: null };
  }

  return { isCheckmate: false, isStalemate: false, isCheck: false, winner: null };
}