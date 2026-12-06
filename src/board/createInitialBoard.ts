// bloom-deps:
import { BoardState, Piece, PieceType, Color } from '../types';

export function createInitialBoard(): BoardState {
  const board: BoardState = Array.from({ length: 8 }, () => Array(8).fill(null));

  const backRankOrder: PieceType[] = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];

  // Row 0: Black back rank
  for (let col = 0; col < 8; col++) {
    board[0][col] = { type: backRankOrder[col], color: 'black' };
  }

  // Row 1: Black pawns
  for (let col = 0; col < 8; col++) {
    board[1][col] = { type: 'pawn', color: 'black' };
  }

  // Rows 2-5: empty (already null)

  // Row 6: White pawns
  for (let col = 0; col < 8; col++) {
    board[6][col] = { type: 'pawn', color: 'white' };
  }

  // Row 7: White back rank
  for (let col = 0; col < 8; col++) {
    board[7][col] = { type: backRankOrder[col], color: 'white' };
  }

  return board;
}