// bloom-deps:
import { Board, Color, PieceType, Position } from '../types';

export function findGeneral(board: Board, color: Color): Position | null {
  const rowStart = color === Color.RED ? 7 : 0;
  const rowEnd = color === Color.RED ? 9 : 2;

  for (let row = rowStart; row <= rowEnd; row++) {
    for (let col = 3; col <= 5; col++) {
      const cell = board[row][col];
      if (cell !== null && cell.type === PieceType.GENERAL && cell.color === color) {
        return { row, col };
      }
    }
  }

  return null;
}