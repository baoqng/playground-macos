// bloom-deps:
import { BoardState, Color, PieceType, Piece } from '../types';

export function createInitialBoard(): BoardState {
  const board: (Piece | null)[][] = [];

  for (let row = 0; row < 8; row++) {
    board[row] = new Array(8).fill(null);
  }

  const backRankTypes: PieceType[] = [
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
    board[0][col] = { type: backRankTypes[col], color: Color.White };
  }

  for (let col = 0; col < 8; col++) {
    board[1][col] = { type: PieceType.Pawn, color: Color.White };
  }

  for (let col = 0; col < 8; col++) {
    board[6][col] = { type: PieceType.Pawn, color: Color.Black };
  }

  for (let col = 0; col < 8; col++) {
    board[7][col] = { type: backRankTypes[col], color: Color.Black };
  }

  return {
    board,
    activeColor: Color.White,
    castlingRights: {
      whiteKingside: true,
      whiteQueenside: true,
      blackKingside: true,
      blackQueenside: true,
    },
    enPassantTarget: null,
    halfMoveClock: 0,
    fullMoveNumber: 1,
    moveHistory: [],
  };
}