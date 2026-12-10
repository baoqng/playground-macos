// bloom-deps:
import { Board, Move, Piece } from '../types';

export function applyMove(board: Board, move: Move): Board {
  try {
    // Step 1: Create a deep copy of the board
    const newBoard: Board = board.map(row =>
      row.map(cell => {
        if (cell === null) return null;
        return { type: cell.type, color: cell.color };
      })
    );

    // Capture the moving piece's color before moving (needed for promotion)
    const movingPiece = newBoard[move.fromRow][move.fromCol];

    // Step 2: Move the piece
    newBoard[move.toRow][move.toCol] = newBoard[move.fromRow][move.fromCol];
    newBoard[move.fromRow][move.fromCol] = null;

    // Step 3: En passant capture
    if (move.isEnPassant === true) {
      // The captured pawn is at [move.fromRow][move.toCol]
      newBoard[move.fromRow][move.toCol] = null;
    }

    // Step 4: Castling — relocate the rook
    if (move.isCastling === true) {
      if (move.toCol === 6) {
        // Kingside: rook moves from [toRow][7] to [toRow][5]
        newBoard[move.toRow][5] = newBoard[move.toRow][7];
        newBoard[move.toRow][7] = null;
      } else if (move.toCol === 2) {
        // Queenside: rook moves from [toRow][0] to [toRow][3]
        newBoard[move.toRow][3] = newBoard[move.toRow][0];
        newBoard[move.toRow][0] = null;
      }
    }

    // Step 5: Promotion — replace piece with queen
    if (move.isPromotion === true) {
      if (movingPiece !== null) {
        const promotedPiece: Piece = {
          type: 'queen',
          color: movingPiece.color,
        };
        newBoard[move.toRow][move.toCol] = promotedPiece;
      }
    }

    return newBoard;
  } catch (error) {
    throw new Error(
      `applyMove failed for move from [${move.fromRow},${move.fromCol}] to [${move.toRow},${move.toCol}]: ${error instanceof Error ? error.message : String(error)}`
    );
  }
}