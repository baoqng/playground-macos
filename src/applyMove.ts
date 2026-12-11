// bloom-deps:
import { Board, Move } from './types';

export function applyMove(board: Board, move: Move): Board {
  if (board === null || board === undefined) {
    throw new Error('Invalid board');
  }
  if (move === null || move === undefined) {
    throw new Error('Invalid move');
  }

  const newBoard: Board = board.map(row => [...row]);

  newBoard[move.to.row][move.to.col] = newBoard[move.from.row][move.from.col];
  newBoard[move.from.row][move.from.col] = null;

  return newBoard;
}