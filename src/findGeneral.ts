// bloom-deps:
import { Board, Color, Position } from './types';

export function findGeneral(board: Board, color: Color): Position | null {
  try {
    for (let row = 0; row <= 9; row++) {
      for (let col = 0; col <= 8; col++) {
        try {
          const cell = board[row][col];
          if (cell !== null && cell !== undefined && cell.type === 'general' && cell.color === color) {
            return { row, col };
          }
        } catch (cellError) {
          // skip inaccessible cells
        }
      }
    }
    return null;
  } catch (error) {
    return null;
  }
}