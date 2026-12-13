// bloom-deps:
import type { Piece, Position } from '../types';

export function isElephantBlocked(board: (Piece | null)[][], from: Position, to: Position): boolean {
  const eyeRow = (from.row + to.row) / 2;
  const eyeCol = (from.col + to.col) / 2;
  return board[eyeRow][eyeCol] !== null;
}