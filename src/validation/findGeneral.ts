// bloom-deps:
import type { Piece, Position, Color } from '../types';

export function findGeneral(board: (Piece | null)[][], color: Color): Position | null {
  try {
    for (let row = 0; row <= 9; row++) {
      for (let col = 0; col <= 8; col++) {
        try {
          const piece = board[row][col];
          if (piece !== null && piece !== undefined) {
            if (piece.color === color && piece.type === 'general') {
              return { row, col };
            }
          }
        } catch (cellError) {
          // If accessing a specific cell fails, continue scanning
          continue;
        }
      }
    }
    return null;
  } catch (error) {
    throw new Error(
      `findGeneral: failed to scan board for ${color} general: ${error instanceof Error ? error.message : String(error)}`
    );
  }
}