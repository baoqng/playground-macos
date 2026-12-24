// bloom-deps:
import { Piece, Move } from '../types';

export function applyMove(board: (Piece | null)[][], move: Move): (Piece | null)[][] {
  const newBoard: (Piece | null)[][] = board.map(row => row.slice());

  newBoard[move.to.row][move.to.col] = newBoard[move.from.row][move.from.col];
  newBoard[move.from.row][move.from.col] = null;

  return newBoard;
}