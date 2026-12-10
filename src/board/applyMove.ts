// bloom-deps:
import { Board, Move, Piece } from '../types';

export function applyMove(board: Board, move: Move): Board {
  // Deep copy the board
  const newBoard: Board = board.map(row => row.map(cell => cell ? { ...cell } : null));

  const piece = newBoard[move.from.row][move.from.col];
  if (!piece) {
    return newBoard;
  }

  // Move piece from source to destination
  newBoard[move.to.row][move.to.col] = piece;
  newBoard[move.from.row][move.from.col] = null;

  // Handle en passant capture
  if (move.isEnPassant === true) {
    // The captured pawn is on the same row as the moving pawn, same col as the destination
    newBoard[move.from.row][move.to.col] = null;
  }

  // Handle castling rook repositioning
  if (move.isCastling === true) {
    if (move.to.col === 6) {
      // Kingside castling: move rook from col 7 to col 5
      const rook = newBoard[move.to.row][7];
      newBoard[move.to.row][5] = rook;
      newBoard[move.to.row][7] = null;
    } else if (move.to.col === 2) {
      // Queenside castling: move rook from col 0 to col 3
      const rook = newBoard[move.to.row][0];
      newBoard[move.to.row][3] = rook;
      newBoard[move.to.row][0] = null;
    }
  }

  // Handle pawn promotion
  if (move.isPromotion === true) {
    const color = piece.color;
    const queen: Piece = { color, type: 'queen' };
    newBoard[move.to.row][move.to.col] = queen;
  }

  return newBoard;
}