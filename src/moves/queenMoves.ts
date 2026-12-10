// bloom-deps:
import { Board, Color, Move } from '../types';
import { getSlidingMoves } from './slidingMoves';

export function getQueenMoves(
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

    if (piece.type !== 'queen' || piece.color !== color) {
      return [];
    }

    const directions: [number, number][] = [
      [-1, -1],
      [-1,  0],
      [-1,  1],
      [ 0, -1],
      [ 0,  1],
      [ 1, -1],
      [ 1,  0],
      [ 1,  1],
    ];

    try {
      return getSlidingMoves(board, row, col, color, directions);
    } catch (err) {
      throw new Error(
        `getQueenMoves: error calling getSlidingMoves for queen at [${row}][${col}]: ${err instanceof Error ? err.message : String(err)}`
      );
    }
  } catch (err) {
    if (err instanceof Error && err.message.startsWith('getQueenMoves:')) {
      throw err;
    }
    throw new Error(
      `getQueenMoves: unexpected error for queen at [${row}][${col}]: ${err instanceof Error ? err.message : String(err)}`
    );
  }
}