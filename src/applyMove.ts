// bloom-deps:
import { Board, Move } from './types';

export function applyMove(board: Board, move: Move): Board {
  // Deep copy the board
  const newBoard: Board = board.map(row => row.map(cell => cell === null ? null : { ...cell }));

  const { from, to } = move;

  // Check bounds to avoid out-of-range access; if out of bounds, return deep copy unchanged
  const fromRowValid = from.row >= 0 && from.row <= 9;
  const fromColValid = from.col >= 0 && from.col <= 8;
  const toRowValid = to.row >= 0 && to.row <= 9;
  const toColValid = to.col >= 0 && to.col <= 8;

  if (!fromRowValid || !fromColValid || !toRowValid || !toColValid) {
    return newBoard;
  }

  const piece = newBoard[from.row][from.col];

  // If the source cell is null, return the deep copy unchanged
  if (piece === null) {
    return newBoard;
  }

  // Move the piece
  newBoard[to.row][to.col] = piece;
  newBoard[from.row][from.col] = null;

  return newBoard;
}