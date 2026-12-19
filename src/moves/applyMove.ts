// bloom-deps:
import { Piece, Move } from '../types';

export function applyMove(board: (Piece | null)[][], move: Move): (Piece | null)[][] {
  // Deep copy the board
  const newBoard: (Piece | null)[][] = board.map(row => row.map(cell => cell ? { ...cell } : null));

  const { from, to } = move;

  // If from position is null or out of bounds, return copy unchanged
  if (
    from == null ||
    from.row == null ||
    from.col == null ||
    from.row < 0 ||
    from.row > 9 ||
    from.col < 0 ||
    from.col > 8
  ) {
    return newBoard;
  }

  // Move the piece
  const piece = newBoard[from.row][from.col];
  newBoard[to.row][to.col] = piece;
  newBoard[from.row][from.col] = null;

  return newBoard;
}