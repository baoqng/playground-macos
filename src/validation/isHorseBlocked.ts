// bloom-deps:
import type { Piece, Position } from '../types';

export function isHorseBlocked(board: (Piece | null)[][], from: Position, to: Position): boolean {
  try {
    const dr = to.row - from.row;
    const dc = to.col - from.col;

    let legRow: number;
    let legCol: number;

    if (Math.abs(dr) === 2) {
      // vertical-first L-shape
      legRow = from.row + (dr > 0 ? 1 : -1);
      legCol = from.col;
    } else {
      // horizontal-first L-shape (Math.abs(dc) === 2)
      legRow = from.row;
      legCol = from.col + (dc > 0 ? 1 : -1);
    }

    const legCell = board[legRow] != null ? board[legRow][legCol] : null;
    return legCell !== null && legCell !== undefined;
  } catch (error) {
    throw new Error(
      `isHorseBlocked failed for from=(${from.row},${from.col}) to=(${to.row},${to.col}): ${error instanceof Error ? error.message : String(error)}`
    );
  }
}