// bloom-deps:
import { Board, Color } from './types';
import { getAllLegalMoves } from './getAllLegalMoves';
import { isInCheck } from './isInCheck';

export function detectGameOver(
  board: Board,
  activeColor: Color
): { isGameOver: boolean; winner: Color | null; gameOverReason: 'checkmate' | 'stalemate' | null } {
  const moves = getAllLegalMoves(board, activeColor);

  if (moves.length > 0) {
    return { isGameOver: false, winner: null, gameOverReason: null };
  }

  const opponent: Color = activeColor === 'red' ? 'black' : 'red';
  const inCheck = isInCheck(board, activeColor);

  if (inCheck) {
    return { isGameOver: true, winner: opponent, gameOverReason: 'checkmate' };
  } else {
    return { isGameOver: true, winner: opponent, gameOverReason: 'stalemate' };
  }
}