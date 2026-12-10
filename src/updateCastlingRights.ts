// bloom-deps:
import { GameState, Move, Board } from './types';

export function updateCastlingRights(
  castlingRights: GameState['castlingRights'],
  move: Move,
  board: Board
): GameState['castlingRights'] {
  const rights = { ...castlingRights };

  // If white king moves from starting square
  if (move.from.row === 7 && move.from.col === 4) {
    rights.whiteKingside = false;
    rights.whiteQueenside = false;
  }

  // If black king moves from starting square
  if (move.from.row === 0 && move.from.col === 4) {
    rights.blackKingside = false;
    rights.blackQueenside = false;
  }

  // White kingside rook square touched
  if ((move.from.row === 7 && move.from.col === 7) || (move.to.row === 7 && move.to.col === 7)) {
    rights.whiteKingside = false;
  }

  // White queenside rook square touched
  if ((move.from.row === 7 && move.from.col === 0) || (move.to.row === 7 && move.to.col === 0)) {
    rights.whiteQueenside = false;
  }

  // Black kingside rook square touched
  if ((move.from.row === 0 && move.from.col === 7) || (move.to.row === 0 && move.to.col === 7)) {
    rights.blackKingside = false;
  }

  // Black queenside rook square touched
  if ((move.from.row === 0 && move.from.col === 0) || (move.to.row === 0 && move.to.col === 0)) {
    rights.blackQueenside = false;
  }

  return rights;
}