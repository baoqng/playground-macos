// bloom-deps:
import { Board, Color, Move } from '../types';
import { getLegalMoves } from './legalMoves';

export function getAllLegalMoves(board: Board, color: Color): Move[] {
  const moves: Move[] = [];
  for (let row = 0; row <= 9; row++) {
    for (let col = 0; col <= 8; col++) {
      const piece = board[row][col];
      if (piece !== null && piece.color === color) {
        const pieceMoves = getLegalMoves(board, { row, col });
        moves.push(...pieceMoves);
      }
    }
  }
  return moves;
}