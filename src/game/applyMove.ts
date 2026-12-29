// bloom-deps:
import { Board, Move } from '../types';

export function applyMove(board: Board, move: Move): Board {
  // Deep copy the board
  const newBoard: Board = board.map(row => row.map(cell => cell ? { ...cell } : null));

  const { from, to } = move;

  // Check if from is out of bounds
  if (
    from.row < 0 || from.row > 9 ||
    from.col < 0 || from.col > 8
  ) {
    return newBoard;
  }

  // Check if the source square is null
  const piece = newBoard[from.row][from.col];
  if (piece === null) {
    return newBoard;
  }

  // Apply the move
  newBoard[from.row][from.col] = null;
  newBoard[to.row][to.col] = piece;

  return newBoard;
}