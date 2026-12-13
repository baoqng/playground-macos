// bloom-deps:
import type { Piece, Color } from '../types';
import { isInCheck } from './isInCheck';
import { getValidMoves } from './getValidMoves';

export function isStalemate(board: (Piece | null)[][], color: Color): boolean {
  try {
    let inCheck: boolean;
    try {
      inCheck = isInCheck(board, color);
    } catch (err) {
      throw new Error(`isStalemate: error calling isInCheck: ${err}`);
    }

    if (inCheck) {
      return false;
    }

    for (let row = 0; row <= 9; row++) {
      for (let col = 0; col <= 8; col++) {
        const cell = board[row] != null ? board[row][col] : null;

        if (cell == null) {
          continue;
        }

        if (cell.color !== color) {
          continue;
        }

        let moves: ReturnType<typeof getValidMoves>;
        try {
          moves = getValidMoves(board, { row, col }, color);
        } catch (err) {
          throw new Error(
            `isStalemate: error calling getValidMoves at [${row}][${col}]: ${err}`
          );
        }

        if (moves != null && moves.length > 0) {
          return false;
        }
      }
    }

    return true;
  } catch (err) {
    throw new Error(`isStalemate: unexpected error: ${err}`);
  }
}