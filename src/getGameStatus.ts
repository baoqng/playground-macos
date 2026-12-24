// bloom-deps:
import { Board, Color, GameStatus } from './types';
import { isInCheck } from './isInCheck';
import { getAllLegalMoves } from './getAllLegalMoves';

export function getGameStatus(
  board: Board,
  nextColor: Color
): { status: GameStatus; isInCheck: boolean } {
  const inCheck = isInCheck(board, nextColor);
  const legalMoves = getAllLegalMoves(board, nextColor);

  if (legalMoves.length === 0) {
    if (inCheck) {
      const status: GameStatus = nextColor === 'red' ? 'black_wins' : 'red_wins';
      return { status, isInCheck: true };
    } else {
      return { status: 'draw', isInCheck: false };
    }
  }

  return { status: 'playing', isInCheck: inCheck };
}