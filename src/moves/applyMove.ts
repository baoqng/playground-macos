// bloom-deps:
import { Board, Move } from '../types';

export function applyMove(board: Board, move: Move): Board {
  // Deep-copy the board
  const newBoard: Board = board.map(row =>
    row.map(cell =>
      cell !== null ? { color: cell.color, type: cell.type } : null
    )
  );

  const { from, to } = move;

  // Check if from is out of bounds
  if (
    from.row < 0 || from.row > 9 ||
    from.col < 0 || from.col > 8
  ) {
    return newBoard;
  }

  // Check if the cell at from is null
  if (newBoard[from.row][from.col] === null) {
    return newBoard;
  }

  // Apply the move
  newBoard[to.row][to.col] = newBoard[from.row][from.col];
  newBoard[from.row][from.col] = null;

  return newBoard;
}