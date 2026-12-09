// bloom-deps:
import { BoardState, Move, Color, PieceType, Piece } from '../types';

export function applyMove(state: BoardState, move: Move): BoardState {
  try {
    // Deep-copy the board
    const newBoard: (Piece | null)[][] = state.board.map(row => row.map(cell => cell ? { ...cell } : null));

    const { from, to } = move;

    // Get the moving piece
    const movingPiece = newBoard[from.row][from.col];
    if (!movingPiece) {
      throw new Error(`No piece at from position [${from.row}][${from.col}]`);
    }

    // Copy castling rights
    const newCastlingRights = { ...state.castlingRights };

    // Handle en passant capture
    if (move.isEnPassant === true) {
      try {
        // Remove the captured pawn at [from.row][to.col]
        newBoard[from.row][to.col] = null;
      } catch (err) {
        throw new Error(`Failed to apply en passant capture: ${err instanceof Error ? err.message : String(err)}`);
      }
    }

    // Move piece from -> to
    newBoard[to.row][to.col] = movingPiece;
    newBoard[from.row][from.col] = null;

    // Handle castling: relocate the rook
    if (move.isCastling === true) {
      try {
        const row = from.row;
        if (to.col === 6) {
          // Kingside: rook moves from col 7 to col 5
          const rook = newBoard[row][7];
          newBoard[row][5] = rook;
          newBoard[row][7] = null;
        } else if (to.col === 2) {
          // Queenside: rook moves from col 0 to col 3
          const rook = newBoard[row][0];
          newBoard[row][3] = rook;
          newBoard[row][0] = null;
        }
      } catch (err) {
        throw new Error(`Failed to apply castling rook move: ${err instanceof Error ? err.message : String(err)}`);
      }
    }

    // Handle promotion
    if (move.isPromotion === true) {
      try {
        newBoard[to.row][to.col] = { type: PieceType.Queen, color: movingPiece.color };
      } catch (err) {
        throw new Error(`Failed to apply promotion: ${err instanceof Error ? err.message : String(err)}`);
      }
    } else {
      // Also auto-promote if pawn reaches back rank (white to row 7, black to row 0)
      try {
        const piece = newBoard[to.row][to.col];
        if (piece && piece.type === PieceType.Pawn) {
          if ((piece.color === Color.White && to.row === 7) || (piece.color === Color.Black && to.row === 0)) {
            newBoard[to.row][to.col] = { type: PieceType.Queen, color: piece.color };
          }
        }
      } catch (err) {
        throw new Error(`Failed to apply auto-promotion: ${err instanceof Error ? err.message : String(err)}`);
      }
    }

    // Update castling rights
    try {
      // If king moved, revoke both sides for that color
      if (movingPiece.type === PieceType.King) {
        if (movingPiece.color === Color.White) {
          newCastlingRights.whiteKingSide = false;
          newCastlingRights.whiteQueenSide = false;
        } else {
          newCastlingRights.blackKingSide = false;
          newCastlingRights.blackQueenSide = false;
        }
      }

      // If rook moved from corner, revoke that side
      if (movingPiece.type === PieceType.Rook) {
        // White rooks start at row 0
        if (from.row === 0 && from.col === 7) {
          newCastlingRights.whiteKingSide = false;
        }
        if (from.row === 0 && from.col === 0) {
          newCastlingRights.whiteQueenSide = false;
        }
        // Black rooks start at row 7
        if (from.row === 7 && from.col === 7) {
          newCastlingRights.blackKingSide = false;
        }
        if (from.row === 7 && from.col === 0) {
          newCastlingRights.blackQueenSide = false;
        }
      }

      // If a rook is captured at a corner, revoke that side
      const capturedPiece = state.board[to.row][to.col];
      if (capturedPiece && capturedPiece.type === PieceType.Rook) {
        if (to.row === 0 && to.col === 7) {
          newCastlingRights.whiteKingSide = false;
        }
        if (to.row === 0 && to.col === 0) {
          newCastlingRights.whiteQueenSide = false;
        }
        if (to.row === 7 && to.col === 7) {
          newCastlingRights.blackKingSide = false;
        }
        if (to.row === 7 && to.col === 0) {
          newCastlingRights.blackQueenSide = false;
        }
      }
    } catch (err) {
      throw new Error(`Failed to update castling rights: ${err instanceof Error ? err.message : String(err)}`);
    }

    // Update en passant target
    let newEnPassantTarget = null;
    try {
      if (movingPiece.type === PieceType.Pawn) {
        // White pawn double push: from row 1 to row 3
        if (movingPiece.color === Color.White && from.row === 1 && to.row === 3) {
          newEnPassantTarget = { row: 2, col: from.col };
        }
        // Black pawn double push: from row 6 to row 4
        else if (movingPiece.color === Color.Black && from.row === 6 && to.row === 4) {
          newEnPassantTarget = { row: 5, col: from.col };
        }
      }
    } catch (err) {
      throw new Error(`Failed to update en passant target: ${err instanceof Error ? err.message : String(err)}`);
    }

    // Toggle turn
    const newTurn = state.turn === Color.White ? Color.Black : Color.White;

    return {
      board: newBoard,
      turn: newTurn,
      castlingRights: newCastlingRights,
      enPassantTarget: newEnPassantTarget,
      status: 'playing',
    };
  } catch (err) {
    throw new Error(`applyMove failed: ${err instanceof Error ? err.message : String(err)}`);
  }
}