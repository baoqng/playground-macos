// bloom-deps:
import { Board, Piece } from './types';

export function createInitialBoard(): Board {
  const board: Board = Array.from({ length: 10 }, () => Array(9).fill(null));

  const backRankTypes: Piece['type'][] = [
    'chariot', 'horse', 'elephant', 'advisor', 'general',
    'advisor', 'elephant', 'horse', 'chariot'
  ];

  // Row 0: Black back rank
  for (let col = 0; col < 9; col++) {
    board[0][col] = { type: backRankTypes[col], color: 'black' };
  }

  // Row 2: Black cannons
  board[2][1] = { type: 'cannon', color: 'black' };
  board[2][7] = { type: 'cannon', color: 'black' };

  // Row 3: Black soldiers
  for (const col of [0, 2, 4, 6, 8]) {
    board[3][col] = { type: 'soldier', color: 'black' };
  }

  // Row 6: Red soldiers
  for (const col of [0, 2, 4, 6, 8]) {
    board[6][col] = { type: 'soldier', color: 'red' };
  }

  // Row 7: Red cannons
  board[7][1] = { type: 'cannon', color: 'red' };
  board[7][7] = { type: 'cannon', color: 'red' };

  // Row 9: Red back rank
  for (let col = 0; col < 9; col++) {
    board[9][col] = { type: backRankTypes[col], color: 'red' };
  }

  return board;
}