// bloom-deps:
import { BoardState, Move, Piece, PieceType, Color } from '../types';

export function applyMove(state: BoardState, move: Move): BoardState {
  try {
    // Deep clone the board
    const newBoard: (Piece | null)[][] = state.board.map(row => row.map(cell => cell ? { ...cell } : null));

    const { from, to } = move;

    // Get the moving piece
    const movingPiece = newBoard[from.row][from.col];
    if (movingPiece === null) {
      throw new Error(`No piece at from square [${from.row}][${from.col}]`);
    }

    // Clone castling rights
    const newCastlingRights = { ...state.castlingRights };

    // Handle en passant capture
    if (move.isEnPassant === true) {
      // Remove the captured pawn at [from.row][to.col]
      newBoard[from.row][to.col] = null;
    }

    // Move the piece from -> to
    newBoard[to.row][to.col] = movingPiece;
    newBoard[from.row][from.col] = null;

    // Handle castling: move the rook
    if (move.isCastling === true) {
      const row = from.row;
      if (to.col === 6) {
        // Kingside: rook from [row][7] to [row][5]
        const rook = newBoard[row][7];
        newBoard[row][5] = rook;
        newBoard[row][7] = null;
      } else if (to.col === 2) {
        // Queenside: rook from [row][0] to [row][3]
        const rook = newBoard[row][0];
        newBoard[row][3] = rook;
        newBoard[row][0] = null;
      }
    }

    // Handle promotion: replace pawn with queen
    if (move.isPromotion === true) {
      newBoard[to.row][to.col] = {
        type: 'queen' as PieceType,
        color: movingPiece.color,
      };
    }

    // Update castling rights based on king movement
    if (movingPiece.type === 'king') {
      if (movingPiece.color === 'white') {
        newCastlingRights.whiteKingside = false;
        newCastlingRights.whiteQueenside = false;
      } else {
        newCastlingRights.blackKingside = false;
        newCastlingRights.blackQueenside = false;
      }
    }

    // Update castling rights based on rook movement (from square)
    if (movingPiece.type === 'rook') {
      if (from.row === 0 && from.col === 0) {
        newCastlingRights.whiteQueenside = false;
      } else if (from.row === 0 && from.col === 7) {
        newCastlingRights.whiteKingside = false;
      } else if (from.row === 7 && from.col === 0) {
        newCastlingRights.blackQueenside = false;
      } else if (from.row === 7 && from.col === 7) {
        newCastlingRights.blackKingside = false;
      }
    }

    // Update castling rights based on captures on rook squares (to square)
    if (to.row === 0 && to.col === 0) {
      newCastlingRights.whiteQueenside = false;
    } else if (to.row === 0 && to.col === 7) {
      newCastlingRights.whiteKingside = false;
    } else if (to.row === 7 && to.col === 0) {
      newCastlingRights.blackQueenside = false;
    } else if (to.row === 7 && to.col === 7) {
      newCastlingRights.blackKingside = false;
    }

    // Update en passant target
    let newEnPassantTarget: { row: number; col: number } | null = null;
    if (movingPiece.type === 'pawn') {
      // White pawn double push: from row 1 to row 3
      if (movingPiece.color === 'white' && from.row === 1 && to.row === 3) {
        newEnPassantTarget = { row: 2, col: from.col };
      }
      // Black pawn double push: from row 6 to row 4
      else if (movingPiece.color === 'black' && from.row === 6 && to.row === 4) {
        newEnPassantTarget = { row: 5, col: from.col };
      }
    }

    // Toggle active color
    const newActiveColor: Color = state.activeColor === 'white' ? 'black' : 'white';

    // Increment fullMoveNumber after black's move
    const newFullMoveNumber = state.activeColor === 'black'
      ? state.fullMoveNumber + 1
      : state.fullMoveNumber;

    // Update half move clock
    // Reset on pawn move or capture; otherwise increment
    const isCapture = move.isEnPassant === true || (
      state.board[to.row][to.col] !== null
    );
    const newHalfMoveClock = (movingPiece.type === 'pawn' || isCapture)
      ? 0
      : state.halfMoveClock + 1;

    return {
      board: newBoard,
      activeColor: newActiveColor,
      castlingRights: newCastlingRights,
      enPassantTarget: newEnPassantTarget,
      halfMoveClock: newHalfMoveClock,
      fullMoveNumber: newFullMoveNumber,
    };
  } catch (error) {
    throw new Error(`applyMove failed: ${error instanceof Error ? error.message : String(error)}`);
  }
}