// bloom-deps:
import { Piece, Move } from '../types';

export function applyMove(board: (Piece | null)[][], move: Move): (Piece | null)[][] {
  const newBoard = board.map(row => [...row]);

  const piece = newBoard[move.from.row][move.from.col];

  if (piece === null) {
    return newBoard;
  }

  newBoard[move.to.row][move.to.col] = piece;
  newBoard[move.from.row][move.from.col] = null;

  return newBoard;
}