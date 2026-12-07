// bloom-deps:
import { BoardState, Piece } from '../types';

export function createInitialBoard(): BoardState {
  const board: BoardState = Array.from({ length: 8 }, () => Array(8).fill(null));

  const backRankOrder: Piece['type'][] = [
    'rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'
  ];

  // White back rank — row 0
  for (let col = 0; col < 8; col++) {
    board[0][col] = { type: backRankOrder[col], color: 'white' };
  }

  // White pawns — row 1
  for (let col = 0; col < 8; col++) {
    board[1][col] = { type: 'pawn', color: 'white' };
  }

  // Rows 2–5 remain null (already initialised)

  // Black pawns — row 6
  for (let col = 0; col < 8; col++) {
    board[6][col] = { type: 'pawn', color: 'black' };
  }

  // Black back rank — row 7
  for (let col = 0; col < 8; col++) {
    board[7][col] = { type: backRankOrder[col], color: 'black' };
  }

  return board;
}