// bloom-deps:
import { BoardState, GameStatus } from '../types';
import { generateLegalMoves } from '../moves/generateLegalMoves';
import { isKingInCheck } from './isKingInCheck';

export function getGameStatus(state: BoardState): GameStatus {
  const legalMoves = generateLegalMoves(state);
  const inCheck = isKingInCheck(state.board, state.activeColor);

  if (legalMoves.length === 0) {
    if (inCheck) {
      return GameStatus.CHECKMATE;
    } else {
      return GameStatus.STALEMATE;
    }
  }

  if (inCheck) {
    return GameStatus.CHECK;
  }

  return GameStatus.ACTIVE;
}