// bloom-deps:
import {
  Board,
  CastlingRights,
  Color,
  GameState,
  GameStatus,
  MoveType,
  Piece,
  PieceType,
} from './types';

export function createInitialBoard(): Board {
  const board: Board = Array.from({ length: 8 }, () =>
    Array.from({ length: 8 }, () => null)
  );

  const backRankOrder: PieceType[] = [
    'rook',
    'knight',
    'bishop',
    'queen',
    'king',
    'bishop',
    'knight',
    'rook',
  ];

  // Row 0: Black back rank
  for (let col = 0; col < 8; col++) {
    board[0][col] = { type: backRankOrder[col], color: 'black' };
  }

  // Row 1: Black pawns
  for (let col = 0; col < 8; col++) {
    board[1][col] = { type: 'pawn', color: 'black' };
  }

  // Rows 2-5: empty (already null)

  // Row 6: White pawns
  for (let col = 0; col < 8; col++) {
    board[6][col] = { type: 'pawn', color: 'white' };
  }

  // Row 7: White back rank
  for (let col = 0; col < 8; col++) {
    board[7][col] = { type: backRankOrder[col], color: 'white' };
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

  return {
    board,
    currentTurn: 'white' as Color,
    castlingRights,
    enPassantTarget: null,
    moveHistory: [],
    status: GameStatus.Active,
  };
}