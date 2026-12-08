// bloom-deps:
import { Piece, Position, Color, PieceType } from '../types';

export function findKing(board: (Piece | null)[][], color: Color): Position {
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece !== null && piece.type === PieceType.King && piece.color === color) {
        return { row, col };
      }
    }
  }
  throw new Error(`No ${color} king found on the board`);
}