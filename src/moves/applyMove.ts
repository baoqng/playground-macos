// bloom-deps:
import { Piece, Move } from '../types';

function isInBounds(row: number, col: number): boolean {
  return row >= 0 && row <= 9 && col >= 0 && col <= 8;
}

export function applyMove(board: (Piece | null)[][], move: Move): (Piece | null)[][] {
  const newBoard: (Piece | null)[][] = board.map(row => [...row]);

  const { from, to } = move;

  if (
    !isInBounds(from.row, from.col) ||
    !isInBounds(to.row, to.col)
  ) {
    return newBoard;
  }

  newBoard[to.row][to.col] = newBoard[from.row][from.col];
  newBoard[from.row][from.col] = null;

  return newBoard;
}