// bloom-deps:
import { BoardState, Move, Color, PieceType, Piece, Square } from '../types';
import { cloneBoardState } from './cloneBoardState';

export function applyMove(state: BoardState, move: Move): BoardState {
  try {
    const newState = cloneBoardState(state);
    const { board } = newState;

    const movingPiece: Piece | null = board[move.from.row][move.from.col];
    if (!movingPiece) {
      throw new Error(`No piece at source square (${move.from.row}, ${move.from.col})`);
    }

    const capturedPiece: Piece | null = board[move.to.row][move.to.col];
    const isPawnMove = movingPiece.type === PieceType.Pawn;
    const isCapture = capturedPiece !== null;

    // Move piece from source to destination
    board[move.to.row][move.to.col] = movingPiece;
    board[move.from.row][move.from.col] = null;

    // Handle en passant capture
    if (move.isEnPassant === true) {
      try {
        // Remove the captured pawn at {row: move.from.row, col: move.to.col}
        board[move.from.row][move.to.col] = null;
      } catch (err) {
        throw new Error(`Failed to apply en passant capture: ${err instanceof Error ? err.message : String(err)}`);
      }
    }

    // Handle castling rook repositioning
    if (move.isCastling === true) {
      try {
        const row = move.from.row;
        if (move.to.col === 6) {
          // Kingside: rook from col 7 to col 5
          const rook = board[row][7];
          board[row][5] = rook;
          board[row][7] = null;
        } else if (move.to.col === 2) {
          // Queenside: rook from col 0 to col 3
          const rook = board[row][0];
          board[row][3] = rook;
          board[row][0] = null;
        }
      } catch (err) {
        throw new Error(`Failed to apply castling rook repositioning: ${err instanceof Error ? err.message : String(err)}`);
      }
    }

    // Handle pawn promotion
    if (move.isPromotion === true) {
      try {
        board[move.to.row][move.to.col] = {
          type: PieceType.Queen,
          color: movingPiece.color,
        };
      } catch (err) {
        throw new Error(`Failed to apply pawn promotion: ${err instanceof Error ? err.message : String(err)}`);
      }
    }

    // Update en passant target
    try {
      const rowDiff = Math.abs(move.to.row - move.from.row);
      if (isPawnMove && rowDiff === 2) {
        newState.enPassantTarget = {
          row: (move.from.row + move.to.row) / 2,
          col: move.from.col,
        };
      } else {
        newState.enPassantTarget = null;
      }
    } catch (err) {
      throw new Error(`Failed to update en passant target: ${err instanceof Error ? err.message : String(err)}`);
    }

    // Update castling rights
    try {
      const cr = newState.castlingRights;

      // If king moves, revoke both castling rights for that color
      if (movingPiece.type === PieceType.King) {
        if (movingPiece.color === Color.White) {
          cr.whiteKingside = false;
          cr.whiteQueenside = false;
        } else {
          cr.blackKingside = false;
          cr.blackQueenside = false;
        }
      }

      // If a rook moves from its starting square
      if (movingPiece.type === PieceType.Rook) {
        if (movingPiece.color === Color.White) {
          if (move.from.row === 0 && move.from.col === 7) {
            cr.whiteKingside = false;
          }
          if (move.from.row === 0 && move.from.col === 0) {
            cr.whiteQueenside = false;
          }
        } else {
          if (move.from.row === 7 && move.from.col === 7) {
            cr.blackKingside = false;
          }
          if (move.from.row === 7 && move.from.col === 0) {
            cr.blackQueenside = false;
          }
        }
      }

      // If a rook is captured on its starting square
      if (capturedPiece !== null && capturedPiece.type === PieceType.Rook) {
        if (capturedPiece.color === Color.White) {
          if (move.to.row === 0 && move.to.col === 7) {
            cr.whiteKingside = false;
          }
          if (move.to.row === 0 && move.to.col === 0) {
            cr.whiteQueenside = false;
          }
        } else {
          if (move.to.row === 7 && move.to.col === 7) {
            cr.blackKingside = false;
          }
          if (move.to.row === 7 && move.to.col === 0) {
            cr.blackQueenside = false;
          }
        }
      }
    } catch (err) {
      throw new Error(`Failed to update castling rights: ${err instanceof Error ? err.message : String(err)}`);
    }

    // Update half move clock
    try {
      const isEnPassantCapture = move.isEnPassant === true;
      if (isPawnMove || isCapture || isEnPassantCapture) {
        newState.halfMoveClock = 0;
      } else {
        newState.halfMoveClock += 1;
      }
    } catch (err) {
      throw new Error(`Failed to update half move clock: ${err instanceof Error ? err.message : String(err)}`);
    }

    // Increment full move number after black moves
    try {
      if (state.activeColor === Color.Black) {
        newState.fullMoveNumber += 1;
      }
    } catch (err) {
      throw new Error(`Failed to update full move number: ${err instanceof Error ? err.message : String(err)}`);
    }

    // Toggle active color
    try {
      newState.activeColor = state.activeColor === Color.White ? Color.Black : Color.White;
    } catch (err) {
      throw new Error(`Failed to toggle active color: ${err instanceof Error ? err.message : String(err)}`);
    }

    // Append move to history
    try {
      newState.moveHistory.push({ ...move });
    } catch (err) {
      throw new Error(`Failed to update move history: ${err instanceof Error ? err.message : String(err)}`);
    }

    return newState;
  } catch (err) {
    throw new Error(`applyMove failed: ${err instanceof Error ? err.message : String(err)}`);
  }
}