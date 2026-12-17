// bloom-deps:
import { BoardGrid, Color } from '../types';
import { getLegalMoves } from '../moves/legalMoves';

export function hasAnyLegalMove(board: BoardGrid, color: Color): boolean {
  for (let r = 0; r <= 9; r++) {
    for (let c = 0; c <= 8; c++) {
      const piece = board[r][c];
      if (piece && piece.color === color) {
        const moves = getLegalMoves(board, { row: r, col: c }, color);
        if (moves.length > 0) {
          return true;
        }
      }
    }
  }
  return false;
}