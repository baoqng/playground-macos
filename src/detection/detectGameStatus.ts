// bloom-deps:
import { Board, Color, GameState, GameStatus, Position } from '../types';
import { getAllLegalMoves } from '../moves/getAllLegalMoves';
import { isInCheck } from '../detection/isInCheck';

export function detectGameStatus(
  board: Board,
  activeColor: Color,
  enPassantTarget: Position | null,
  castlingRights: GameState['castlingRights']
): GameStatus {
  const legalMoves = getAllLegalMoves(board, activeColor, enPassantTarget, castlingRights);

  if (legalMoves.length > 0) {
    return 'active';
  }

  if (isInCheck(board, activeColor)) {
    return 'checkmate';
  }

  return 'stalemate';
}