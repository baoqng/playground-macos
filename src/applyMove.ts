// bloom-deps:
import { Board, Move } from './types';

export function applyMove(board: Board, move: Move): Board {
  const { from, to } = move;

  if (
    from.row < 0 || from.row > 9 ||
    from.col < 0 || from.col > 8
  ) {
    throw new Error('Invalid move position');
  }

  if (
    to.row < 0 || to.row > 9 ||
    to.col < 0 || to.col > 8
  ) {
    throw new Error('Invalid move position');
  }

  const newBoard: Board = board.map(row => [...row]);

  newBoard[to.row][to.col] = board[from.row][from.col];
  newBoard[from.row][from.col] = null;

  return newBoard;
}