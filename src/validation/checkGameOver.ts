// bloom-deps:
import { BoardState, Color, GameStatus } from '../types';
import { getAllLegalMoves } from './getAllLegalMoves';

export function checkGameOver(board: BoardState, currentTurn: Color): GameStatus {
  const legalMoves = getAllLegalMoves(board, currentTurn);

  if (legalMoves.length > 0) {
    return 'playing';
  }

  if (currentTurn === 'red') {
    return 'black_wins';
  }

  return 'red_wins';
}