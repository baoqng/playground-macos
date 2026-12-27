// bloom-deps:
import { Board, Move } from '../types';

export function applyMove(board: Board, move: Move): Board {
  const newBoard: Board = board.map(row => [...row]);
  const piece = newBoard[move.from.row][move.from.col];
  newBoard[move.to.row][move.to.col] = piece;
  newBoard[move.from.row][move.from.col] = null;
  return newBoard;
}