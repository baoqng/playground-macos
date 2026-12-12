// bloom-deps:
import { BoardState, Color, Move } from '../types';
import { getLegalMoves } from './getLegalMoves';

export function getAllLegalMoves(board: BoardState, color: Color): Move[] {
  if (color !== 'red' && color !== 'black') {
    return [];
  }

  const result: Move[] = [];

  for (let row = 0; row <= 9; row++) {
    for (let col = 0; col <= 8; col++) {
      const piece = board[row]?.[col];
      if (piece !== null && piece !== undefined && piece.color === color) {
        const moves = getLegalMoves(board, { row, col }, color);
        result.push(...moves);
      }
    }
  }

  return result;
}