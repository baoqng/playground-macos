// bloom-deps:
import { Board, Color, Move } from '../types';
import { getSlidingMoves } from './slidingMoves';

export function getRookMoves(
  board: Board,
  row: number,
  col: number,
  color: Color
): Move[] {
  try {
    if (row < 0 || row > 7 || col < 0 || col > 7) {
      return [];
    }

    const piece = board[row][col];
    if (piece === null || piece === undefined) {
      return [];
    }

    if (piece.type !== 'rook' || piece.color !== color) {
      return [];
    }

    try {
      return getSlidingMoves(board, row, col, color, [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ]);
    } catch (slidingError) {
      throw new Error(
        `getRookMoves: error computing sliding moves for rook at [${row}][${col}]: ${
          slidingError instanceof Error ? slidingError.message : String(slidingError)
        }`
      );
    }
  } catch (err) {
    if (err instanceof Error && err.message.startsWith('getRookMoves:')) {
      throw err;
    }
    throw new Error(
      `getRookMoves: unexpected error at [${row}][${col}]: ${
        err instanceof Error ? err.message : String(err)
      }`
    );
  }
}