// bloom-deps:
import { Board, Color, PieceType, Piece } from './types';

export function createInitialBoard(): Board {
  const board: Board = Array.from({ length: 10 }, () =>
    Array.from({ length: 9 }, () => null)
  );

  const black = Color.BLACK;
  const red = Color.RED;

  // Black back rank (row 0)
  const blackBackRank: [number, number, PieceType][] = [
    [0, 0, PieceType.CHARIOT],
    [0, 1, PieceType.HORSE],
    [0, 2, PieceType.ELEPHANT],
    [0, 3, PieceType.ADVISOR],
    [0, 4, PieceType.GENERAL],
    [0, 5, PieceType.ADVISOR],
    [0, 6, PieceType.ELEPHANT],
    [0, 7, PieceType.HORSE],
    [0, 8, PieceType.CHARIOT],
  ];

  for (const [row, col, type] of blackBackRank) {
    board[row][col] = { type, color: black };
  }

  // Black cannons (row 2)
  board[2][1] = { type: PieceType.CANNON, color: black };
  board[2][7] = { type: PieceType.CANNON, color: black };

  // Black soldiers (row 3)
  for (const col of [0, 2, 4, 6, 8]) {
    board[3][col] = { type: PieceType.SOLDIER, color: black };
  }

  // Red back rank (row 9)
  const redBackRank: [number, number, PieceType][] = [
    [9, 0, PieceType.CHARIOT],
    [9, 1, PieceType.HORSE],
    [9, 2, PieceType.ELEPHANT],
    [9, 3, PieceType.ADVISOR],
    [9, 4, PieceType.GENERAL],
    [9, 5, PieceType.ADVISOR],
    [9, 6, PieceType.ELEPHANT],
    [9, 7, PieceType.HORSE],
    [9, 8, PieceType.CHARIOT],
  ];

  for (const [row, col, type] of redBackRank) {
    board[row][col] = { type, color: red };
  }

  // Red cannons (row 7)
  board[7][1] = { type: PieceType.CANNON, color: red };
  board[7][7] = { type: PieceType.CANNON, color: red };

  // Red soldiers (row 6)
  for (const col of [0, 2, 4, 6, 8]) {
    board[6][col] = { type: PieceType.SOLDIER, color: red };
  }

  return board;
}