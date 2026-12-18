// bloom-deps:
import { Piece, Color, Move } from '../types';
import { getLegalMoves } from './legalMoves';

export function getAllLegalMoves(board: (Piece | null)[][], color: Color): Move[] {
  if (color !== 'red' && color !== 'black') {
    return [];
  }

  const allMoves: Move[] = [];

  for (let r = 0; r <= 9; r++) {
    for (let c = 0; c <= 8; c++) {
      const piece = board[r][c];
      if (piece !== null && piece.color === color) {
        const moves = getLegalMoves(board, { row: r, col: c });
        for (const move of moves) {
          allMoves.push(move);
        }
      }
    }
  }

  return allMoves;
}