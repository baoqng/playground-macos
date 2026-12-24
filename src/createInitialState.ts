// bloom-deps:
import { GameState, Board, Piece } from './types';

export function createInitialState(): GameState {
  const board: Board = Array.from({ length: 10 }, () => Array(9).fill(null));

  const blackBackRank: Piece[] = [
    { color: 'black', type: 'chariot' },
    { color: 'black', type: 'horse' },
    { color: 'black', type: 'elephant' },
    { color: 'black', type: 'advisor' },
    { color: 'black', type: 'general' },
    { color: 'black', type: 'advisor' },
    { color: 'black', type: 'elephant' },
    { color: 'black', type: 'horse' },
    { color: 'black', type: 'chariot' },
  ];

  const redBackRank: Piece[] = [
    { color: 'red', type: 'chariot' },
    { color: 'red', type: 'horse' },
    { color: 'red', type: 'elephant' },
    { color: 'red', type: 'advisor' },
    { color: 'red', type: 'general' },
    { color: 'red', type: 'advisor' },
    { color: 'red', type: 'elephant' },
    { color: 'red', type: 'horse' },
    { color: 'red', type: 'chariot' },
  ];

  // Row 0: Black back rank
  for (let col = 0; col < 9; col++) {
    board[0][col] = blackBackRank[col];
  }

  // Row 2: Black cannons
  board[2][1] = { color: 'black', type: 'cannon' };
  board[2][7] = { color: 'black', type: 'cannon' };

  // Row 3: Black soldiers
  board[3][0] = { color: 'black', type: 'soldier' };
  board[3][2] = { color: 'black', type: 'soldier' };
  board[3][4] = { color: 'black', type: 'soldier' };
  board[3][6] = { color: 'black', type: 'soldier' };
  board[3][8] = { color: 'black', type: 'soldier' };

  // Row 6: Red soldiers
  board[6][0] = { color: 'red', type: 'soldier' };
  board[6][2] = { color: 'red', type: 'soldier' };
  board[6][4] = { color: 'red', type: 'soldier' };
  board[6][6] = { color: 'red', type: 'soldier' };
  board[6][8] = { color: 'red', type: 'soldier' };

  // Row 7: Red cannons
  board[7][1] = { color: 'red', type: 'cannon' };
  board[7][7] = { color: 'red', type: 'cannon' };

  // Row 9: Red back rank
  for (let col = 0; col < 9; col++) {
    board[9][col] = redBackRank[col];
  }

  return {
    board,
    activeColor: 'red',
    status: 'playing',
    isInCheck: false,
  };
}