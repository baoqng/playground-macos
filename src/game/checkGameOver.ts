// bloom-deps:
import { Board, Color } from '../types';
import { getAllLegalMoves } from './getAllLegalMoves';
import { isInCheck } from '../detection/isInCheck';

export function checkGameOver(
  board: Board,
  activeColor: Color
): { isCheckmate: boolean; isStalemate: boolean; gameOverMessage: string } {
  const allMoves = getAllLegalMoves(board, activeColor);

  if (allMoves.length > 0) {
    return { isCheckmate: false, isStalemate: false, gameOverMessage: '' };
  }

  const inCheck = isInCheck(board, activeColor);

  if (inCheck) {
    const gameOverMessage =
      activeColor === 'red' ? 'Black wins by checkmate' : 'Red wins by checkmate';
    return { isCheckmate: true, isStalemate: false, gameOverMessage };
  }

  return { isCheckmate: false, isStalemate: true, gameOverMessage: 'Draw by stalemate' };
}