import { Board, Move } from './types';

export function applyMove(board: Board, move: Move): Board {
  // Deep copy the board
  const newBoard: Board = board.map(row => row.map(cell => cell ? { ...cell } : null));

  const piece = newBoard[move.from.row][move.from.col];

  // If no piece at source, return copy unchanged
  if (piece === null) {
    return newBoard;
  }

  // Handle the case where from and to are the same square
  if (move.from.row === move.to.row && move.from.col === move.to.col) {
    // Piece stays in place, just return the deep copy
    return newBoard;
  }

  // Perform the basic move
  newBoard[move.to.row][move.to.col] = piece;
  newBoard[move.from.row][move.from.col] = null;

  // Handle en passant: remove the captured pawn at [from.row][to.col]
  if (move.isEnPassant === true) {
    newBoard[move.from.row][move.to.col] = null;
  }

  // Handle castling: reposition the rook
  if (move.isCastling === true) {
    if (move.to.col === 6) {
      // Kingside castling: move rook from col 7 to col 5
      const rook = newBoard[move.to.row][7];
      newBoard[move.to.row][5] = rook ? { color: rook.color, type: 'rook' } : { color: piece.color, type: 'rook' };
      newBoard[move.to.row][7] = null;
    } else if (move.to.col === 2) {
      // Queenside castling: move rook from col 0 to col 3
      const rook = newBoard[move.to.row][0];
      newBoard[move.to.row][3] = rook ? { color: rook.color, type: 'rook' } : { color: piece.color, type: 'rook' };
      newBoard[move.to.row][0] = null;
    }
  }

  // Handle promotion: automatically promote to queen
  if (move.isPromotion === true) {
    newBoard[move.to.row][move.to.col] = { color: piece.color, type: 'queen' };
  }

  return newBoard;
}