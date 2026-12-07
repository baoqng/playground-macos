// bloom-deps:
import { BoardState, Color, PieceType, Piece, CastlingRights, Move } from '../types';

export function createInitialBoard(): BoardState {
  const createPiece = (type: PieceType, color: Color): Piece => ({ type, color });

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

  const board: (Piece | null)[][] = [];

  // Row 0: black back rank
  board[0] = backRankTypes.map((type) => createPiece(type, Color.Black));

  // Row 1: black pawns
  board[1] = Array.from({ length: 8 }, () => createPiece(PieceType.Pawn, Color.Black));

  // Rows 2-5: empty
  for (let row = 2; row <= 5; row++) {
    board[row] = Array.from({ length: 8 }, () => null);
  }

  // Row 6: white pawns
  board[6] = Array.from({ length: 8 }, () => createPiece(PieceType.Pawn, Color.White));

  // Row 7: white back rank
  board[7] = backRankTypes.map((type) => createPiece(type, Color.White));

  const castlingRights: CastlingRights = {
    whiteKingside: true,
    whiteQueenside: true,
    blackKingside: true,
    blackQueenside: true,
  };

  const moveHistory: Move[] = [];

  return {
    board,
    activeColor: Color.White,
    castlingRights,
    enPassantTarget: null,
    moveHistory,
  };
}