// bloom-deps:
import { Board, Square, Move } from '../types';
import { getSlidingMoves } from './slidingMoves';

export function getQueenMoves(board: Board, from: Square): Move[] {
  try {
    const piece = board[from.row][from.col];
    if (piece === null || piece.type !== 'queen') {
      return [];
    }
    try {
      return getSlidingMoves(board, from, [
        [-1, -1],
        [-1, 0],
        [-1, +1],
        [0, -1],
        [0, +1],
        [+1, -1],
        [+1, 0],
        [+1, +1],
      ]);
    } catch (slidingError) {
      throw new Error(`getQueenMoves: error calling getSlidingMoves: ${slidingError}`);
    }
  } catch (err) {
    if (err instanceof Error && err.message.startsWith('getQueenMoves:')) {
      throw err;
    }
    throw new Error(`getQueenMoves: unexpected error: ${err}`);
  }
}