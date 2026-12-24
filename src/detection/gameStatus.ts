// bloom-deps:
import { Board, Color } from '../types';
import { getAllLegalMoves } from '../moves/allLegalMoves';

export function getGameStatus(board: Board, activeColor: Color): 'playing' | 'checkmate_red_wins' | 'checkmate_black_wins' {
  const legalMoves = getAllLegalMoves(board, activeColor);

  if (legalMoves.length > 0) {
    return 'playing';
  }

  if (activeColor === 'red') {
    return 'checkmate_black_wins';
  } else {
    return 'checkmate_red_wins';
  }
}