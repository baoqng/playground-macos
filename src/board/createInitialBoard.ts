// bloom-deps:
import { BoardState, Color, PieceType, Piece } from '../types';

export function createInitialBoard(): BoardState {
  const board: (Piece | null)[][] = [];

  for (let row = 0; row < 8; row++) {
    board[row] = new Array(8).fill(null);
  }

  const backRankOrder: PieceType[] = [
    PieceType.Rook,
    PieceType.Knight,
    PieceType.Bishop,
    PieceType.Queen,
    PieceType.King,
    PieceType.Bishop,
    PieceType.Knight,
    PieceType.Rook,
  ];

  for (let col = 0; col < 8; col++) {
    board[0][col] = { type: backRankOrder[col], color: Color.White };
  }

  for (let col = 0; col < 8; col++) {
    board[1][col] = { type: PieceType.Pawn, color: Color.White };
  }

  for (let row = 2; row <= 5; row++) {
    for (let col = 0; col < 8; col++) {
      board[row][col] = null;
    }
  }

  for (let col = 0; col < 8; col++) {
    board[6][col] = { type: PieceType.Pawn, color: Color.Black };
  }

  for (let col = 0; col < 8; col++) {
    board[7][col] = { type: backRankOrder[col], color: Color.Black };
  }

  return {
    board,
    turn: Color.White,
    castlingRights: {
      whiteKingSide: true,
      whiteQueenSide: true,
      blackKingSide: true,
      blackQueenSide: true,
    },
    enPassantTarget: null,
    status: 'playing',
  };
}