// bloom-deps:
import { Board, Move } from '../types';
import { cloneBoard } from './cloneBoard';

export function applyMove(board: Board, move: Move): Board {
  const newBoard = cloneBoard(board);
  newBoard[move.to.row][move.to.col] = newBoard[move.from.row][move.from.col];
  newBoard[move.from.row][move.from.col] = null;
  return newBoard;
}