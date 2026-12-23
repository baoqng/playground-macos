// bloom-deps:
import { Board, Move, ROWS, COLS } from '../types';

export function applyMove(board: Board, move: Move): Board {
  const { from, to } = move;

  if (
    from.row < 0 || from.row >= ROWS ||
    from.col < 0 || from.col >= COLS ||
    to.row < 0 || to.row >= ROWS ||
    to.col < 0 || to.col >= COLS
  ) {
    throw new Error('Invalid move positions');
  }

  const newBoard: Board = board.map(row => [...row]);

  newBoard[to.row][to.col] = newBoard[from.row][from.col];
  newBoard[from.row][from.col] = null;

  return newBoard;
}