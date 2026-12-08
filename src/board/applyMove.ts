// bloom-deps:
import { BoardState, Move, Color, PieceType, Piece } from '../types';
import { cloneBoard } from './cloneBoard';

export function applyMove(state: BoardState, move: Move): BoardState {
  try {
    const newState = cloneBoard(state);
    const { from, to } = move;

    const piece = newState.board[from.row][from.col];
    if (!piece) {
      throw new Error(`No piece at position (${from.row}, ${from.col})`);
    }

    const capturedPiece = newState.board[to.row][to.col];
    const isCapture = capturedPiece !== null || move.isEnPassant === true;
    const isPawnMove = piece.type === PieceType.Pawn;

    // Move the piece from -> to
    newState.board[to.row][to.col] = piece;
    newState.board[from.row][from.col] = null;

    // Handle en passant capture
    if (move.isEnPassant === true) {
      try {
        // Remove the captured pawn at (from.row, to.col)
        newState.board[from.row][to.col] = null;
      } catch (err) {
        throw new Error(`Failed to apply en passant capture: ${err instanceof Error ? err.message : String(err)}`);
      }
    }

    // Handle castling: relocate the rook
    if (move.isCastling === true) {
      try {
        const row = from.row;
        if (to.col === 6) {
          // Kingside: move rook from (row, 7) to (row, 5)
          const rook = newState.board[row][7];
          newState.board[row][5] = rook;
          newState.board[row][7] = null;
        } else if (to.col === 2) {
          // Queenside: move rook from (row, 0) to (row, 3)
          const rook = newState.board[row][0];
          newState.board[row][3] = rook;
          newState.board[row][0] = null;
        }
      } catch (err) {
        throw new Error(`Failed to apply castling rook move: ${err instanceof Error ? err.message : String(err)}`);
      }
    }

    // Handle promotion
    if (move.isPromotion === true) {
      try {
        const promotionPieceType = move.promotionPiece ?? PieceType.Queen;
        const promotedPiece: Piece = {
          type: promotionPieceType,
          color: piece.color,
        };
        newState.board[to.row][to.col] = promotedPiece;
      } catch (err) {
        throw new Error(`Failed to apply promotion: ${err instanceof Error ? err.message : String(err)}`);
      }
    }

    // Update castling rights
    try {
      if (piece.type === PieceType.King) {
        // King moved: disable both sides for that color
        if (piece.color === Color.White) {
          newState.castlingRights.whiteKingside = false;
          newState.castlingRights.whiteQueenside = false;
        } else {
          newState.castlingRights.blackKingside = false;
          newState.castlingRights.blackQueenside = false;
        }
      } else if (piece.type === PieceType.Rook) {
        // Rook moved from starting square: disable that side
        // White rooks start at (0,0) and (0,7)
        // Black rooks start at (7,0) and (7,7)
        if (piece.color === Color.White) {
          if (from.row === 0 && from.col === 0) {
            newState.castlingRights.whiteQueenside = false;
          } else if (from.row === 0 && from.col === 7) {
            newState.castlingRights.whiteKingside = false;
          }
        } else {
          if (from.row === 7 && from.col === 0) {
            newState.castlingRights.blackQueenside = false;
          } else if (from.row === 7 && from.col === 7) {
            newState.castlingRights.blackKingside = false;
          }
        }
      }

      // Also update castling rights if a rook is captured on its starting square
      if (capturedPiece !== null && capturedPiece.type === PieceType.Rook) {
        if (capturedPiece.color === Color.White) {
          if (to.row === 0 && to.col === 0) {
            newState.castlingRights.whiteQueenside = false;
          } else if (to.row === 0 && to.col === 7) {
            newState.castlingRights.whiteKingside = false;
          }
        } else {
          if (to.row === 7 && to.col === 0) {
            newState.castlingRights.blackQueenside = false;
          } else if (to.row === 7 && to.col === 7) {
            newState.castlingRights.blackKingside = false;
          }
        }
      }
    } catch (err) {
      throw new Error(`Failed to update castling rights: ${err instanceof Error ? err.message : String(err)}`);
    }

    // Set en passant target
    try {
      const rowDiff = Math.abs(to.row - from.row);
      if (isPawnMove && rowDiff === 2) {
        // Double push: set enPassantTarget to the skipped square
        const skippedRow = (from.row + to.row) / 2;
        newState.enPassantTarget = { row: skippedRow, col: from.col };
      } else {
        newState.enPassantTarget = null;
      }
    } catch (err) {
      throw new Error(`Failed to set en passant target: ${err instanceof Error ? err.message : String(err)}`);
    }

    // Update halfMoveClock
    try {
      if (isPawnMove || isCapture) {
        newState.halfMoveClock = 0;
      } else {
        newState.halfMoveClock = state.halfMoveClock + 1;
      }
    } catch (err) {
      throw new Error(`Failed to update half move clock: ${err instanceof Error ? err.message : String(err)}`);
    }

    // Toggle active color
    newState.activeColor = state.activeColor === Color.White ? Color.Black : Color.White;

    // Increment fullMoveNumber after black moves
    if (state.activeColor === Color.Black) {
      newState.fullMoveNumber = state.fullMoveNumber + 1;
    }

    // Push move onto moveHistory
    newState.moveHistory = [...state.moveHistory, move];

    return newState;
  } catch (err) {
    throw new Error(`applyMove failed: ${err instanceof Error ? err.message : String(err)}`);
  }
}