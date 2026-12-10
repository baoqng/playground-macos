// bloom-deps:
import { CastlingRights, Move, Board } from '../types';

export function updateCastlingRights(
  castlingRights: CastlingRights,
  move: Move,
  board: Board
): CastlingRights {
  const newRights: CastlingRights = {
    whiteKingside: castlingRights.whiteKingside,
    whiteQueenside: castlingRights.whiteQueenside,
    blackKingside: castlingRights.blackKingside,
    blackQueenside: castlingRights.blackQueenside,
  };

  // Rule 1: White king moves from [7][4]
  if (move.fromRow === 7 && move.fromCol === 4) {
    newRights.whiteKingside = false;
    newRights.whiteQueenside = false;
  }

  // Rule 2: White kingside rook moves from [7][7] OR piece captured at [7][7]
  if (move.fromRow === 7 && move.fromCol === 7) {
    newRights.whiteKingside = false;
  }
  if (move.toRow === 7 && move.toCol === 7) {
    newRights.whiteKingside = false;
  }

  // Rule 3: White queenside rook moves from [7][0] OR piece captured at [7][0]
  if (move.fromRow === 7 && move.fromCol === 0) {
    newRights.whiteQueenside = false;
  }
  if (move.toRow === 7 && move.toCol === 0) {
    newRights.whiteQueenside = false;
  }

  // Rule 4: Black king moves from [0][4]
  if (move.fromRow === 0 && move.fromCol === 4) {
    newRights.blackKingside = false;
    newRights.blackQueenside = false;
  }

  // Rule 5: Black kingside rook moves from [0][7] OR piece captured at [0][7]
  if (move.fromRow === 0 && move.fromCol === 7) {
    newRights.blackKingside = false;
  }
  if (move.toRow === 0 && move.toCol === 7) {
    newRights.blackKingside = false;
  }

  // Rule 6: Black queenside rook moves from [0][0] OR piece captured at [0][0]
  if (move.fromRow === 0 && move.fromCol === 0) {
    newRights.blackQueenside = false;
  }
  if (move.toRow === 0 && move.toCol === 0) {
    newRights.blackQueenside = false;
  }

  return newRights;
}