// bloom-deps:
import { Board, Color } from '../types';
import { getAllLegalMoves } from '../moves/getAllLegalMoves';
import { isInCheck } from '../detection/isInCheck';

export function detectGameEnd(
  board: Board,
  activeColor: Color
): { isCheckmate: boolean; isStalemate: boolean; winner: Color | null } {
  const allMoves = getAllLegalMoves(board, activeColor);

  if (allMoves.length > 0) {
    return { isCheckmate: false, isStalemate: false, winner: null };
  }

  const inCheck = isInCheck(board, activeColor);

  if (inCheck) {
    const winner: Color = activeColor === 'red' ? 'black' : 'red';
    return { isCheckmate: true, isStalemate: false, winner };
  }

  return { isCheckmate: false, isStalemate: true, winner: null };
}