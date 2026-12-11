// bloom-deps:
import { Board, Color, PieceType } from './types';

export function isFlyingGeneralViolation(board: Board): boolean {
  try {
    let redRow: number | null = null;
    let redCol: number | null = null;
    let blackRow: number | null = null;
    let blackCol: number | null = null;

    // Search for Red General in rows 7-9, cols 3-5
    for (let row = 7; row <= 9; row++) {
      for (let col = 3; col <= 5; col++) {
        const cell = board[row]?.[col];
        if (cell !== null && cell !== undefined) {
          if (cell.type === PieceType.GENERAL && cell.color === Color.RED) {
            redRow = row;
            redCol = col;
          }
        }
      }
    }

    // Search for Black General in rows 0-2, cols 3-5
    for (let row = 0; row <= 2; row++) {
      for (let col = 3; col <= 5; col++) {
        const cell = board[row]?.[col];
        if (cell !== null && cell !== undefined) {
          if (cell.type === PieceType.GENERAL && cell.color === Color.BLACK) {
            blackRow = row;
            blackCol = col;
          }
        }
      }
    }

    // If either General is not found, return false
    if (redRow === null || redCol === null || blackRow === null || blackCol === null) {
      return false;
    }

    // If their col values differ, return false
    if (redCol !== blackCol) {
      return false;
    }

    const col = redCol;
    const minRow = Math.min(redRow, blackRow);
    const maxRow = Math.max(redRow, blackRow);

    // Check all rows between the two generals
    for (let row = minRow + 1; row <= maxRow - 1; row++) {
      const cell = board[row]?.[col];
      if (cell !== null && cell !== undefined) {
        // There is an intervening piece, no flying general violation
        return false;
      }
    }

    // No intervening pieces found — flying general violation
    return true;
  } catch (error) {
    // Handle any unexpected errors (e.g., malformed board)
    console.error('Error in isFlyingGeneralViolation:', error);
    return false;
  }
}