// bloom-deps:
import { CastlingRights, Move, Board } from '../types';

export function updateCastlingRights(
  castlingRights: CastlingRights,
  move: Move,
  _board: Board
): CastlingRights {
  const updated: CastlingRights = { ...castlingRights };

  const { from, to, capturedPiecePos } = move;

  // If white king moves from (0,4), revoke both white castling rights
  if (from.row === 0 && from.col === 4) {
    updated.whiteKingSide = false;
    updated.whiteQueenSide = false;
  }

  // If black king moves from (7,4), revoke both black castling rights
  if (from.row === 7 && from.col === 4) {
    updated.blackKingSide = false;
    updated.blackQueenSide = false;
  }

  // If a piece moves from (0,0), revoke whiteQueenSide
  if (from.row === 0 && from.col === 0) {
    updated.whiteQueenSide = false;
  }

  // If a piece moves from (0,7), revoke whiteKingSide
  if (from.row === 0 && from.col === 7) {
    updated.whiteKingSide = false;
  }

  // If a piece moves from (7,0), revoke blackQueenSide
  if (from.row === 7 && from.col === 0) {
    updated.blackQueenSide = false;
  }

  // If a piece moves from (7,7), revoke blackKingSide
  if (from.row === 7 && from.col === 7) {
    updated.blackKingSide = false;
  }

  // Determine the effective capture position (en passant uses capturedPiecePos, normal capture uses to)
  const capturePos = capturedPiecePos ?? (board[to.row] !== undefined && board[to.row][to.col] !== null ? to : null);

  if (capturePos !== null && capturePos !== undefined) {
    // If a piece is captured on (0,0), revoke whiteQueenSide
    if (capturePos.row === 0 && capturePos.col === 0) {
      updated.whiteQueenSide = false;
    }

    // If a piece is captured on (0,7), revoke whiteKingSide
    if (capturePos.row === 0 && capturePos.col === 7) {
      updated.whiteKingSide = false;
    }

    // If a piece is captured on (7,0), revoke blackQueenSide
    if (capturePos.row === 7 && capturePos.col === 0) {
      updated.blackQueenSide = false;
    }

    // If a piece is captured on (7,7), revoke blackKingSide
    if (capturePos.row === 7 && capturePos.col === 7) {
      updated.blackKingSide = false;
    }
  }

  // Also check the 'to' position for captures (when capturedPiecePos is not set)
  if (!capturedPiecePos) {
    if (to.row === 0 && to.col === 0) {
      updated.whiteQueenSide = false;
    }
    if (to.row === 0 && to.col === 7) {
      updated.whiteKingSide = false;
    }
    if (to.row === 7 && to.col === 0) {
      updated.blackQueenSide = false;
    }
    if (to.row === 7 && to.col === 7) {
      updated.blackKingSide = false;
    }
  }

  return updated;
}