// bloom-deps:
import {
  Color,
  PieceType,
  GameStatus,
  type Board,
  type GameState,
  type Piece,
  type CastlingRights,
} from './types';

export function createInitialBoard(): Board {
  const board: Board = Array.from({ length: 8 }, () =>
    Array.from({ length: 8 }, () => null)
  );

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

  // Black occupies rows 0-1 (row 0 = rank 8, Black back rank)
  for (let col = 0; col < 8; col++) {
    const backRankPiece: Piece = { type: backRankOrder[col], color: Color.Black };
    board[0][col] = backRankPiece;
    board[1][col] = { type: PieceType.Pawn, color: Color.Black };
  }

  // Rows 2-5 remain null (already initialized)

  // White occupies rows 6-7 (row 7 = rank 1, White back rank)
  for (let col = 0; col < 8; col++) {
    board[6][col] = { type: PieceType.Pawn, color: Color.White };
    const backRankPiece: Piece = { type: backRankOrder[col], color: Color.White };
    board[7][col] = backRankPiece;
  }

  return board;
}

export function createInitialGameState(): GameState {
  const board = createInitialBoard();

  const castlingRights: CastlingRights = {
    whiteKingside: true,
    whiteQueenside: true,
    blackKingside: true,
    blackQueenside: true,
  };

  const gameState: GameState = {
    board,
    turn: Color.White,
    castlingRights,
    enPassantTarget: null,
    moveHistory: [],
    status: GameStatus.Normal,
  };

  return gameState;
}