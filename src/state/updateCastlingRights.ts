// bloom-deps:
import { GameState, Move, Board } from '../types';

export function updateCastlingRights(
  castlingRights: GameState['castlingRights'],
  move: Move,
  board: Board
): GameState['castlingRights'] {
  const updated = { ...castlingRights };

  const piece = board[move.from.row]?.[move.from.col] ?? null;

  if (piece !== null) {
    if (piece.type === 'king') {
      if (move.from.row === 0 && move.from.col === 4) {
        updated.whiteKingside = false;
        updated.whiteQueenside = false;
      } else if (move.from.row === 7 && move.from.col === 4) {
        updated.blackKingside = false;
        updated.blackQueenside = false;
      }
    }

    if (piece.type === 'rook') {
      if (move.from.row === 0 && move.from.col === 0) {
        updated.whiteQueenside = false;
      } else if (move.from.row === 0 && move.from.col === 7) {
        updated.whiteKingside = false;
      } else if (move.from.row === 7 && move.from.col === 0) {
        updated.blackQueenside = false;
      } else if (move.from.row === 7 && move.from.col === 7) {
        updated.blackKingside = false;
      }
    }
  }

  if (move.to.row === 0 && move.to.col === 0) {
    updated.whiteQueenside = false;
  } else if (move.to.row === 0 && move.to.col === 7) {
    updated.whiteKingside = false;
  } else if (move.to.row === 7 && move.to.col === 0) {
    updated.blackQueenside = false;
  } else if (move.to.row === 7 && move.to.col === 7) {
    updated.blackKingside = false;
  }

  return updated;
}