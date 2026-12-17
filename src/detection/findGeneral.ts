// bloom-deps:
import { BoardType, Color, Position } from '../types';

export function findGeneralPosition(board: BoardType, color: Color): Position | null {
  for (let r = 0; r <= 9; r++) {
    for (let c = 0; c <= 8; c++) {
      const piece = board[r][c];
      if (piece !== null && piece.type === 'general' && piece.color === color) {
        return { row: r, col: c };
      }
    }
  }
  return null;
}