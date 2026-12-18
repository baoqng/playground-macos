// bloom-deps:
import { Board, Color, Move } from './types';
import { getLegalMoves } from './getLegalMoves';

export function getAllLegalMoves(board: Board, color: Color): Move[] {
  const result: Move[] = [];

  for (let row = 0; row < 10; row++) {
    for (let col = 0; col < 9; col++) {
      const piece = board[row][col];
      if (piece !== null && piece.color === color) {
        const moves = getLegalMoves(board, { row, col }, color);
        for (const move of moves) {
          result.push(move);
        }
      }
    }
  }

  return result;
}