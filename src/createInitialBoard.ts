// bloom-deps:
import { Board, Piece } from './types';

export function createInitialBoard(): Board {
  const board: Board = Array.from({ length: 10 }, () => Array(9).fill(null));

  const makePiece = (color: Piece['color'], type: Piece['type']): Piece => ({ color, type });

  // Black back rank (row 0)
  board[0][0] = makePiece('black', 'chariot');
  board[0][1] = makePiece('black', 'horse');
  board[0][2] = makePiece('black', 'elephant');
  board[0][3] = makePiece('black', 'advisor');
  board[0][4] = makePiece('black', 'general');
  board[0][5] = makePiece('black', 'advisor');
  board[0][6] = makePiece('black', 'elephant');
  board[0][7] = makePiece('black', 'horse');
  board[0][8] = makePiece('black', 'chariot');

  // Black cannons (row 2)
  board[2][1] = makePiece('black', 'cannon');
  board[2][7] = makePiece('black', 'cannon');

  // Black soldiers (row 3)
  board[3][0] = makePiece('black', 'soldier');
  board[3][2] = makePiece('black', 'soldier');
  board[3][4] = makePiece('black', 'soldier');
  board[3][6] = makePiece('black', 'soldier');
  board[3][8] = makePiece('black', 'soldier');

  // Red soldiers (row 6)
  board[6][0] = makePiece('red', 'soldier');
  board[6][2] = makePiece('red', 'soldier');
  board[6][4] = makePiece('red', 'soldier');
  board[6][6] = makePiece('red', 'soldier');
  board[6][8] = makePiece('red', 'soldier');

  // Red cannons (row 7)
  board[7][1] = makePiece('red', 'cannon');
  board[7][7] = makePiece('red', 'cannon');

  // Red back rank (row 9)
  board[9][0] = makePiece('red', 'chariot');
  board[9][1] = makePiece('red', 'horse');
  board[9][2] = makePiece('red', 'elephant');
  board[9][3] = makePiece('red', 'advisor');
  board[9][4] = makePiece('red', 'general');
  board[9][5] = makePiece('red', 'advisor');
  board[9][6] = makePiece('red', 'elephant');
  board[9][7] = makePiece('red', 'horse');
  board[9][8] = makePiece('red', 'chariot');

  return board;
}