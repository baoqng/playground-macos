// bloom-deps:
import { Board, Color, Move } from './types';
import { getLegalMoves } from './getLegalMoves';

export function getAllLegalMoves(board: Board, color: Color): Move[] {
  const result: Move[] = [];

  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 9; c++) {
      const piece = board[r][c];
      if (piece !== null && piece.color === color) {
        const moves = getLegalMoves(board, { row: r, col: c }, color);
        for (const move of moves) {
          result.push(move);
        }
      }
    }
  }

  return result;
}