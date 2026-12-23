// bloom-deps:
import { Board, Color, Move } from '../types';
import { getLegalMoves } from './getLegalMoves';

export function getAllLegalMovesForColor(board: Board, color: Color): Move[] {
  if (color !== 'red' && color !== 'black') {
    return [];
  }

  const moves: Move[] = [];

  for (let r = 0; r <= 9; r++) {
    for (let c = 0; c <= 8; c++) {
      const piece = board[r][c];
      if (piece !== null && piece.color === color) {
        const pieceMoves = getLegalMoves(board, { row: r, col: c });
        for (const move of pieceMoves) {
          moves.push(move);
        }
      }
    }
  }

  return moves;
}