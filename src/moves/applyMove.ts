// bloom-deps:
import { Board, Move } from '../types';

export function applyMove(board: Board, move: Move): Board {
  if (
    move.from.row < 0 || move.from.row > 9 ||
    move.from.col < 0 || move.from.col > 8
  ) {
    throw new Error('Invalid move position');
  }

  if (
    move.to.row < 0 || move.to.row > 9 ||
    move.to.col < 0 || move.to.col > 8
  ) {
    throw new Error('Invalid move position');
  }

  if (board[move.from.row][move.from.col] === null) {
    throw new Error('No piece at from position');
  }

  const newBoard: Board = board.map(row => [...row]);

  newBoard[move.to.row][move.to.col] = newBoard[move.from.row][move.from.col];
  newBoard[move.from.row][move.from.col] = null;

  return newBoard;
}