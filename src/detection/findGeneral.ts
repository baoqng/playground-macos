// bloom-deps:
import { Board, Color, Position } from '../types';

export function findGeneral(board: Board, color: Color): Position | null {
  for (let row = 0; row <= 9; row++) {
    if (!board[row]) continue;
    for (let col = 0; col <= 8; col++) {
      const piece = board[row][col];
      if (piece !== null && piece !== undefined && piece.type === 'general' && piece.color === color) {
        return { row, col };
      }
    }
  }
  return null;
}