// bloom-deps:
import { Board, Color, Position } from '../types';

export function findGeneral(board: Board, color: Color): Position | null {
  for (let row = 0; row < board.length; row++) {
    const rowArr = board[row];
    for (let col = 0; col < rowArr.length; col++) {
      const piece = rowArr[col];
      if (piece !== null && piece.type === 'general' && piece.color === color) {
        return { row, col };
      }
    }
  }
  return null;
}