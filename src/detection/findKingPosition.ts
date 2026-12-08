// bloom-deps:
import { BoardState, Color, Position, PieceType } from '../types';

export function findKingPosition(board: BoardState, color: Color): Position | null {
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece !== null && piece.type === PieceType.King && piece.color === color) {
        return { row, col };
      }
    }
  }
  return null;
}