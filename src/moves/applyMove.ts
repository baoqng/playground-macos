// bloom-deps:
import { BoardType, Move } from '../types';
import { cloneBoard } from '../types';

export function applyMove(board: BoardType, move: Move): BoardType {
  const newBoard = cloneBoard(board);
  const piece = newBoard[move.from.row][move.from.col];
  newBoard[move.to.row][move.to.col] = piece;
  newBoard[move.from.row][move.from.col] = null;
  return newBoard;
}