// bloom-deps:
import { BoardState, Piece } from '../types';

export function initBoard(): BoardState {
  const board: BoardState = Array.from({ length: 10 }, () =>
    Array.from({ length: 9 }, () => null)
  );

  const r = (type: Piece['type']): Piece => ({ color: 'red', type });
  const b = (type: Piece['type']): Piece => ({ color: 'black', type });

  // Red back rank (row 0)
  board[0][0] = r('chariot');
  board[0][1] = r('horse');
  board[0][2] = r('elephant');
  board[0][3] = r('advisor');
  board[0][4] = r('general');
  board[0][5] = r('advisor');
  board[0][6] = r('elephant');
  board[0][7] = r('horse');
  board[0][8] = r('chariot');

  // Red cannons (row 2)
  board[2][1] = r('cannon');
  board[2][7] = r('cannon');

  // Red soldiers (row 3)
  board[3][0] = r('soldier');
  board[3][2] = r('soldier');
  board[3][4] = r('soldier');
  board[3][6] = r('soldier');
  board[3][8] = r('soldier');

  // Black back rank (row 9)
  board[9][0] = b('chariot');
  board[9][1] = b('horse');
  board[9][2] = b('elephant');
  board[9][3] = b('advisor');
  board[9][4] = b('general');
  board[9][5] = b('advisor');
  board[9][6] = b('elephant');
  board[9][7] = b('horse');
  board[9][8] = b('chariot');

  // Black cannons (row 7)
  board[7][1] = b('cannon');
  board[7][7] = b('cannon');

  // Black soldiers (row 6)
  board[6][0] = b('soldier');
  board[6][2] = b('soldier');
  board[6][4] = b('soldier');
  board[6][6] = b('soldier');
  board[6][8] = b('soldier');

  return board;
}