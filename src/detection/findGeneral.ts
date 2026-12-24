// bloom-deps:
import { Board, Color, Position } from '../types';

export function findGeneralPosition(board: Board, color: Color): Position | null {
  const rows = color === 'red' ? [7, 8, 9] : [0, 1, 2];
  const cols = [3, 4, 5];

  for (const row of rows) {
    for (const col of cols) {
      const piece = board[row][col];
      if (piece !== null && piece.type === 'general' && piece.color === color) {
        return { row, col };
      }
    }
  }

  return null;
}