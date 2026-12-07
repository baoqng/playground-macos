// bloom-deps:
import { Piece, PieceType, Color } from '../types';

export function createInitialBoard(): (Piece | null)[][] {
  const board: (Piece | null)[][] = Array.from({ length: 8 }, () =>
    Array(8).fill(null)
  );

  const backRank: PieceType[] = [
    'rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'
  ];

  // Black back rank (row 0)
  for (let col = 0; col < 8; col++) {
    board[0][col] = { type: backRank[col], color: 'black' };
  }

  // Black pawns (row 1)
  for (let col = 0; col < 8; col++) {
    board[1][col] = { type: 'pawn', color: 'black' };
  }

  // Rows 2-5 remain null (already initialized)

  // White pawns (row 6)
  for (let col = 0; col < 8; col++) {
    board[6][col] = { type: 'pawn', color: 'white' };
  }

  // White back rank (row 7)
  for (let col = 0; col < 8; col++) {
    board[7][col] = { type: backRank[col], color: 'white' };
  }

  return board;
}