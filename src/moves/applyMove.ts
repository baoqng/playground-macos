// bloom-deps:
import { Move, Piece } from '../types';

export function applyMove(
  board: (Piece | null)[][],
  move: Move
): (Piece | null)[][] {
  const deepCopy = (): (Piece | null)[][] => {
    return board.map(row =>
      row.map(cell => (cell !== null ? { color: cell.color, type: cell.type } : null))
    );
  };

  const { from, to } = move;

  // Check if from is out of bounds
  if (
    from.row < 0 ||
    from.row > 9 ||
    from.col < 0 ||
    from.col > 8
  ) {
    return deepCopy();
  }

  const piece = board[from.row][from.col];

  // If no piece at from, return deep copy unchanged
  if (piece === null) {
    return deepCopy();
  }

  const newBoard = deepCopy();
  newBoard[from.row][from.col] = null;
  newBoard[to.row][to.col] = { color: piece.color, type: piece.type };

  return newBoard;
}