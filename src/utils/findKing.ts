// bloom-deps:
import { Piece, Color, Position, PieceType } from '../types';

export function findKing(board: (Piece | null)[][], color: Color): Position {
  for (let row = 0; row < board.length; row++) {
    for (let col = 0; col < board[row].length; col++) {
      const piece = board[row][col];
      if (piece !== null && piece.type === PieceType.King && piece.color === color) {
        return { row, col };
      }
    }
  }
  throw new Error(`No king of color ${color} found on the board`);
}