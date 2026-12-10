// bloom-deps:
import { Board, Color, Move } from '../types';
import { getSlidingMoves } from './slidingMoves';

export function getBishopMoves(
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

    if (piece.type !== 'bishop' || piece.color !== color) {
      return [];
    }

    try {
      const directions: [number, number][] = [
        [-1, -1],
        [-1, 1],
        [1, -1],
        [1, 1],
      ];

      return getSlidingMoves(board, row, col, color, directions);
    } catch (err) {
      throw new Error(
        `getBishopMoves: error calling getSlidingMoves at [${row}][${col}]: ${err instanceof Error ? err.message : String(err)}`
      );
    }
  } catch (err) {
    if (err instanceof Error && err.message.startsWith('getBishopMoves:')) {
      throw err;
    }
    throw new Error(
      `getBishopMoves: unexpected error at [${row}][${col}]: ${err instanceof Error ? err.message : String(err)}`
    );
  }
}