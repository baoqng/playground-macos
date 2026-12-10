// bloom-deps:
import { Move, Board } from '../types';

export function computeEnPassantTarget(
  move: Move,
  board: Board
): { row: number; col: number } | null {
  try {
    const piece = board[move.fromRow][move.fromCol];

    if (piece === null || piece === undefined) {
      return null;
    }

    if (piece.type === 'pawn' && Math.abs(move.toRow - move.fromRow) === 2) {
      const targetRow = (move.fromRow + move.toRow) / 2;
      const targetCol = move.fromCol;
      return { row: targetRow, col: targetCol };
    }

    return null;
  } catch (error) {
    return null;
  }
}