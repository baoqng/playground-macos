// bloom-deps:
import { Board, Color, Position } from '../types';

export function findKing(board: Board, color: Color): Position {
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece !== null && piece.type === 'king' && piece.color === color) {
        return { row, col };
      }
    }
  }
  throw new Error(`No ${color} king found on the board`);
}