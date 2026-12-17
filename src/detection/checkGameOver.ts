// bloom-deps:
import { BoardType, Color } from '../types';
import { getAllLegalMoves } from '../moves/allLegalMoves';
import { isInCheck } from './isInCheck';

export function checkGameOver(board: BoardType, activeColor: Color): { gameOver: boolean; message: string } {
  const legalMoves = getAllLegalMoves(board, activeColor);

  if (legalMoves.length > 0) {
    return { gameOver: false, message: '' };
  }

  const inCheck = isInCheck(board, activeColor);

  if (inCheck) {
    const message = activeColor === 'red' ? 'Black wins by checkmate' : 'Red wins by checkmate';
    return { gameOver: true, message };
  }

  return { gameOver: true, message: 'Draw by stalemate' };
}