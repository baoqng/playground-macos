import type { Piece, Move } from '../types';
import { cloneBoard } from '../boardUtils';

export function applyMove(board: (Piece | null)[][], move: Move): (Piece | null)[][] {
  const cloned = cloneBoard(board);
  const piece = cloned[move.from.row][move.from.col];
  cloned[move.to.row][move.to.col] = piece;
  if (move.from.row !== move.to.row || move.from.col !== move.to.col) {
    cloned[move.from.row][move.from.col] = null;
  }
  return cloned;
}