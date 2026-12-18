// bloom-deps:
import { Piece, Color } from '../types';
import { getAllLegalMoves } from '../moves/allLegalMoves';
import { isInCheck } from './isInCheck';

export function detectGameEnd(
  board: (Piece | null)[][],
  activeColor: Color
): { gameOver: boolean; result: string | null } {
  const legalMoves = getAllLegalMoves(board, activeColor);

  if (legalMoves.length > 0) {
    return { gameOver: false, result: null };
  }

  const inCheck = isInCheck(board, activeColor);

  if (inCheck) {
    const result = activeColor === 'red' ? 'Black wins by checkmate!' : 'Red wins by checkmate!';
    return { gameOver: true, result };
  }

  return { gameOver: true, result: 'Stalemate! The game is a draw.' };
}