// bloom-deps:
import { Board, Move } from './types';
import { cloneBoard } from './cloneBoard';

export function applyMove(board: Board, move: Move): Board {
  const clone = cloneBoard(board);
  clone[move.to.row][move.to.col] = clone[move.from.row][move.from.col];
  clone[move.from.row][move.from.col] = null;
  return clone;
}