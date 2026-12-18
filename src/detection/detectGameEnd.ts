// bloom-deps:
import { Board, Color } from '../types';
import { getAllLegalMoves } from '../moves/allLegalMoves';

export function detectGameEnd(board: Board, activeColor: Color): { gameOver: boolean; winner: Color | null } {
  const legalMoves = getAllLegalMoves(board, activeColor);

  if (legalMoves.length > 0) {
    return { gameOver: false, winner: null };
  }

  const winner: Color = activeColor === 'red' ? 'black' : 'red';
  return { gameOver: true, winner };
}