import { Board, Move } from '../types';

export function applyMove(board: Board, move: Move): Board {
  // Deep copy the board
  const newBoard: Board = board.map(row => row.map(cell => cell ? { ...cell } : null));

  const piece = newBoard[move.from.row][move.from.col];

  // If source square is null, return unchanged deep copy
  if (piece === null) {
    return newBoard;
  }

  // If from and to are the same square, just return the deep copy (piece stays)
  if (move.from.row === move.to.row && move.from.col === move.to.col) {
    return newBoard;
  }

  // Move piece to destination
  newBoard[move.to.row][move.to.col] = piece;
  // Empty source square
  newBoard[move.from.row][move.from.col] = null;

  return newBoard;
}