// bloom-deps:
import { CastlingRights, Board, Move } from '../types';

export function updateCastlingRights(
  castlingRights: CastlingRights,
  board: Board,
  move: Move
): CastlingRights {
  const updated: CastlingRights = {
    white: { ...castlingRights.white },
    black: { ...castlingRights.black },
  };

  const movingPiece = board[move.from.row][move.from.col];

  if (movingPiece) {
    if (movingPiece.type === 'king') {
      if (movingPiece.color === 'white') {
        updated.white.kingSide = false;
        updated.white.queenSide = false;
      } else {
        updated.black.kingSide = false;
        updated.black.queenSide = false;
      }
    } else if (movingPiece.type === 'rook') {
      if (movingPiece.color === 'white') {
        if (move.from.row === 0 && move.from.col === 0) {
          updated.white.queenSide = false;
        } else if (move.from.row === 0 && move.from.col === 7) {
          updated.white.kingSide = false;
        }
      } else {
        if (move.from.row === 7 && move.from.col === 0) {
          updated.black.queenSide = false;
        } else if (move.from.row === 7 && move.from.col === 7) {
          updated.black.kingSide = false;
        }
      }
    }
  }

  if (move.capturedPiecePos !== undefined) {
    const capturedPiece = board[move.capturedPiecePos.row][move.capturedPiecePos.col];
    if (capturedPiece && capturedPiece.type === 'rook') {
      if (capturedPiece.color === 'white') {
        if (move.capturedPiecePos.row === 0 && move.capturedPiecePos.col === 0) {
          updated.white.queenSide = false;
        } else if (move.capturedPiecePos.row === 0 && move.capturedPiecePos.col === 7) {
          updated.white.kingSide = false;
        }
      } else {
        if (move.capturedPiecePos.row === 7 && move.capturedPiecePos.col === 0) {
          updated.black.queenSide = false;
        } else if (move.capturedPiecePos.row === 7 && move.capturedPiecePos.col === 7) {
          updated.black.kingSide = false;
        }
      }
    }
  }

  return updated;
}