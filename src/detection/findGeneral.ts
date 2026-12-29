// bloom-deps:
import { Board, Color, Position } from '../types';

export function findGeneral(board: Board, color: Color): Position | null {
  const rowMin = color === 'red' ? 7 : 0;
  const rowMax = color === 'red' ? 9 : 2;
  const colMin = 3;
  const colMax = 5;

  for (let row = rowMin; row <= rowMax; row++) {
    for (let col = colMin; col <= colMax; col++) {
      const cell = board[row][col];
      if (cell !== null && cell.type === 'general' && cell.color === color) {
        return { row, col };
      }
    }
  }

  return null;
}