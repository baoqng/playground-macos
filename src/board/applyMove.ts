// bloom-deps:
import { Board, Move } from '../types';

export function applyMove(board: Board, move: Move): Board {
  const { from, to } = move;

  if (from.row < 0 || from.row > 9) {
    throw new Error(`move.from.row out of bounds: ${from.row}`);
  }
  if (from.col < 0 || from.col > 8) {
    throw new Error(`move.from.col out of bounds: ${from.col}`);
  }
  if (to.row < 0 || to.row > 9) {
    throw new Error(`move.to.row out of bounds: ${to.row}`);
  }
  if (to.col < 0 || to.col > 8) {
    throw new Error(`move.to.col out of bounds: ${to.col}`);
  }

  const piece = board[from.row][from.col];
  if (piece === null) {
    throw new Error('No piece at source');
  }

  const newBoard: Board = board.map(row => row.slice());

  newBoard[to.row][to.col] = piece;
  newBoard[from.row][from.col] = null;

  return newBoard;
}