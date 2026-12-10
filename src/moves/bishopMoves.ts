// bloom-deps:
import { Board, Square, Move } from '../types';
import { getSlidingMoves } from './slidingMoves';

export function getBishopMoves(board: Board, from: Square): Move[] {
  try {
    const piece = board[from.row][from.col];
    if (piece === null || piece === undefined) {
      return [];
    }
    if (piece.type !== 'bishop') {
      return [];
    }
    try {
      const moves = getSlidingMoves(board, from, [
        [-1, -1],
        [-1, +1],
        [+1, -1],
        [+1, +1],
      ]);
      return moves;
    } catch (err) {
      throw new Error(`getBishopMoves: error calling getSlidingMoves from [${from.row}][${from.col}]: ${err}`);
    }
  } catch (err) {
    if (err instanceof Error && err.message.startsWith('getBishopMoves:')) {
      throw err;
    }
    throw new Error(`getBishopMoves: unexpected error at [${from.row}][${from.col}]: ${err}`);
  }
}