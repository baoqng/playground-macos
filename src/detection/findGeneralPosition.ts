// bloom-deps:
import { BoardState, Color, Position } from '../types';

export function findGeneralPosition(board: BoardState, color: Color): Position | null {
  for (let row = 0; row <= 9; row++) {
    for (let col = 0; col <= 8; col++) {
      const piece = board[row][col];
      if (piece !== null && piece.color === color && piece.type === 'general') {
        return { row, col };
      }
    }
  }
  return null;
}