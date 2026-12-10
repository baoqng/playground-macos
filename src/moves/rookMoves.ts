// bloom-deps:
import { Board, Square, Move } from '../types';
import { getSlidingMoves } from './slidingMoves';

export function getRookMoves(board: Board, from: Square): Move[] {
  try {
    const piece = board[from.row][from.col];
    if (piece === null || piece === undefined) {
      return [];
    }
    if (piece.type !== 'rook') {
      return [];
    }
    try {
      const moves = getSlidingMoves(board, from, [[-1, 0], [+1, 0], [0, -1], [0, +1]]);
      return moves;
    } catch (err) {
      throw new Error(`getRookMoves: error calling getSlidingMoves: ${err instanceof Error ? err.message : String(err)}`);
    }
  } catch (err) {
    if (err instanceof Error && err.message.startsWith('getRookMoves:')) {
      throw err;
    }
    throw new Error(`getRookMoves: unexpected error: ${err instanceof Error ? err.message : String(err)}`);
  }
}