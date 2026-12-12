// bloom-deps:
import { BoardState, Move } from '../types';
import { cloneBoard } from './cloneBoard';

export function applyMove(board: BoardState, move: Move): BoardState {
  const newBoard = cloneBoard(board);
  const piece = newBoard[move.from.row][move.from.col];
  newBoard[move.to.row][move.to.col] = piece;
  newBoard[move.from.row][move.from.col] = null;
  return newBoard;
}