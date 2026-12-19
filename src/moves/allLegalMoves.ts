// bloom-deps:
import { Piece, Color, Move } from '../types';
import { getLegalMoves } from './legalMoves';

export function getAllLegalMoves(board: (Piece | null)[][], color: Color): Move[] {
  try {
    const moves: Move[] = [];

    for (let row = 0; row <= 9; row++) {
      for (let col = 0; col <= 8; col++) {
        const cell = board[row][col];
        if (cell !== null && cell.color === color) {
          const pieceMoves = getLegalMoves(board, color, { row, col });
          moves.push(...pieceMoves);
        }
      }
    }

    return moves;
  } catch (error) {
    throw new Error(`getAllLegalMoves failed: ${error instanceof Error ? error.message : String(error)}`);
  }
}