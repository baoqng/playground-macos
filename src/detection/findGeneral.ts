// bloom-deps:
import { Board, Color, Position } from '../types';

export function findGeneralPosition(board: Board, color: Color): Position | null {
  for (let row = 0; row < board.length; row++) {
    for (let col = 0; col < board[row].length; col++) {
      const piece = board[row][col];
      if (piece !== null && piece.type === 'general' && piece.color === color) {
        return { row, col };
      }
    }
  }
  return null;
}