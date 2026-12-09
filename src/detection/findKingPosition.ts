// bloom-deps:
import { Board, PieceColor, Position } from '../types';

export function findKingPosition(board: Board, color: PieceColor): Position {
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece !== null && piece.type === 'king' && piece.color === color) {
        return { row, col };
      }
    }
  }
  throw new Error(`No king of color '${color}' found on the board`);
}