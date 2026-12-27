// bloom-deps:
import { Position, Color, Piece } from '../types';

export function findGeneral(board: (Piece | null)[][], color: Color): Position | null {
  for (let row = 0; row < 10; row++) {
    for (let col = 0; col < 9; col++) {
      const cell = board[row][col];
      if (cell !== null && cell.color === color && cell.type === 'general') {
        return { row, col };
      }
    }
  }
  return null;
}