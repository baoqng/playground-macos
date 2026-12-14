// bloom-deps:
import { Board, PieceType, Color, Cell } from '../types';

export function createInitialBoard(): Board {
  const board: Board = Array.from({ length: 10 }, () => Array(9).fill(null) as Cell[]);

  // Row 0: Black back rank
  const backRankTypes = [
    PieceType.CHARIOT,
    PieceType.HORSE,
    PieceType.ELEPHANT,
    PieceType.ADVISOR,
    PieceType.GENERAL,
    PieceType.ADVISOR,
    PieceType.ELEPHANT,
    PieceType.HORSE,
    PieceType.CHARIOT,
  ];

  for (let col = 0; col < 9; col++) {
    board[0][col] = { type: backRankTypes[col], color: Color.BLACK };
  }

  // Row 2: Black cannons
  board[2][1] = { type: PieceType.CANNON, color: Color.BLACK };
  board[2][7] = { type: PieceType.CANNON, color: Color.BLACK };

  // Row 3: Black soldiers at even columns
  for (let col = 0; col < 9; col += 2) {
    board[3][col] = { type: PieceType.SOLDIER, color: Color.BLACK };
  }

  // Row 6: Red soldiers at even columns
  for (let col = 0; col < 9; col += 2) {
    board[6][col] = { type: PieceType.SOLDIER, color: Color.RED };
  }

  // Row 7: Red cannons
  board[7][1] = { type: PieceType.CANNON, color: Color.RED };
  board[7][7] = { type: PieceType.CANNON, color: Color.RED };

  // Row 9: Red back rank
  for (let col = 0; col < 9; col++) {
    board[9][col] = { type: backRankTypes[col], color: Color.RED };
  }

  return board;
}