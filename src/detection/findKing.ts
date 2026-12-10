// bloom-deps:
import { Board, Color } from '../types';

export function findKing(board: Board, color: Color): { row: number; col: number } {
  try {
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const cell = board[row][col];
        if (cell !== null && cell.type === 'king' && cell.color === color) {
          return { row, col };
        }
      }
    }
    throw new Error('King not found');
  } catch (error) {
    if (error instanceof Error && error.message === 'King not found') {
      throw error;
    }
    throw new Error(`findKing failed: ${error instanceof Error ? error.message : String(error)}`);
  }
}