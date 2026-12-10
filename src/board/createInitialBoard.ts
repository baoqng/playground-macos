// bloom-deps:
import { Board } from '../types';

export function createInitialBoard(): Board {
  const board: Board = Array.from({ length: 8 }, () => Array(8).fill(null));

  const backRankOrder: Array<'rook' | 'knight' | 'bishop' | 'queen' | 'king' | 'bishop' | 'knight' | 'rook'> = [
    'rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'
  ];

  // Row 0: white back rank
  for (let col = 0; col < 8; col++) {
    board[0][col] = { color: 'white', type: backRankOrder[col] };
  }

  // Row 1: white pawns
  for (let col = 0; col < 8; col++) {
    board[1][col] = { color: 'white', type: 'pawn' };
  }

  // Rows 2-5: empty (null already set)

  // Row 6: black pawns
  for (let col = 0; col < 8; col++) {
    board[6][col] = { color: 'black', type: 'pawn' };
  }

  // Row 7: black back rank
  for (let col = 0; col < 8; col++) {
    board[7][col] = { color: 'black', type: backRankOrder[col] };
  }

  return board;
}