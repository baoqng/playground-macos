// bloom-deps:
import { Board, PieceColor, Position } from '../types';

export function findGeneralPosition(board: Board, color: PieceColor): Position | null {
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