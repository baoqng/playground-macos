// bloom-deps:
import { Board, Color, Piece, PieceType } from './types';

export function createInitialBoard(): Board {
  const board: Board = Array.from({ length: 8 }, () => Array(8).fill(null));

  const majorPieceOrder: PieceType[] = [
    PieceType.Rook,
    PieceType.Knight,
    PieceType.Bishop,
    PieceType.Queen,
    PieceType.King,
    PieceType.Bishop,
    PieceType.Knight,
    PieceType.Rook,
  ];

  // Row 0: Black major pieces (rank 8 — Black back rank)
  for (let col = 0; col < 8; col++) {
    board[0][col] = { type: majorPieceOrder[col], color: Color.Black } as Piece;
  }

  // Row 1: Black pawns
  for (let col = 0; col < 8; col++) {
    board[1][col] = { type: PieceType.Pawn, color: Color.Black } as Piece;
  }

  // Rows 2–5: empty (null already from initialization)

  // Row 6: White pawns
  for (let col = 0; col < 8; col++) {
    board[6][col] = { type: PieceType.Pawn, color: Color.White } as Piece;
  }

  // Row 7: White major pieces (rank 1 — White back rank)
  for (let col = 0; col < 8; col++) {
    board[7][col] = { type: majorPieceOrder[col], color: Color.White } as Piece;
  }

  return board;
}