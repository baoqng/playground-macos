// bloom-deps:
import { Board, Color, Position, PieceType } from './types';

export function findGeneral(board: Board, color: Color): Position {
  for (let row = 0; row <= 9; row++) {
    for (let col = 0; col <= 8; col++) {
      const piece = board[row][col];
      if (piece !== null && piece !== undefined) {
        if (piece.type === PieceType.GENERAL && piece.color === color) {
          return { row, col };
        }
      }
    }
  }
  throw new Error('General not found');
}