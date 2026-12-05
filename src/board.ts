// bloom-deps:
import {
  Color,
  PieceType,
  GameStatus,
  type Piece,
  type GameState,
} from './types';

function makePiece(type: PieceType, color: Color): Piece {
  return { type, color, hasMoved: false };
}

export function createInitialBoard(): (Piece | null)[][] {
  const board: (Piece | null)[][] = Array.from({ length: 8 }, () =>
    Array(8).fill(null)
  );

  // Back-rank piece order (cols 0-7)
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

  // Black occupies rows 0-1 (row 0 = back rank, row 1 = pawns)
  for (let col = 0; col < 8; col++) {
    board[0][col] = makePiece(backRankOrder[col], Color.Black);
    board[1][col] = makePiece(PieceType.Pawn, Color.Black);
  }

  // White occupies rows 6-7 (row 6 = pawns, row 7 = back rank)
  for (let col = 0; col < 8; col++) {
    board[6][col] = makePiece(PieceType.Pawn, Color.White);
    board[7][col] = makePiece(backRankOrder[col], Color.White);
  }

  return board;
}

export function createInitialGameState(): GameState {
  return {
    board: createInitialBoard(),
    currentPlayer: Color.White,
    moveHistory: [],
    capturedPieces: [],
    status: GameStatus.Active,
    enPassantTarget: null,
    halfMoveClock: 0,
    fullMoveNumber: 1,
  };
}