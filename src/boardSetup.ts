// bloom-deps:
import {
  Board,
  CastlingRights,
  GameState,
  Piece,
  PieceColor,
  PieceType,
  BLACK_BACK_RANK,
  BLACK_PAWN_START_ROW,
  WHITE_BACK_RANK,
  WHITE_PAWN_START_ROW,
  BOARD_SIZE,
} from './types';

const BACK_RANK_ORDER: PieceType[] = [
  'rook',
  'knight',
  'bishop',
  'queen',
  'king',
  'bishop',
  'knight',
  'rook',
];

function createPiece(type: PieceType, color: PieceColor): Piece {
  return { type, color };
}

export function createInitialBoard(): Board {
  const board: Board = Array.from({ length: BOARD_SIZE }, () =>
    Array<Piece | null>(BOARD_SIZE).fill(null)
  );

  // Row 0: Black back rank (rank 8)
  for (let col = 0; col < BOARD_SIZE; col++) {
    board[BLACK_BACK_RANK][col] = createPiece(BACK_RANK_ORDER[col], 'black');
  }

  // Row 1: Black pawns (rank 7)
  for (let col = 0; col < BOARD_SIZE; col++) {
    board[BLACK_PAWN_START_ROW][col] = createPiece('pawn', 'black');
  }

  // Rows 2–5: empty (already null)

  // Row 6: White pawns (rank 2)
  for (let col = 0; col < BOARD_SIZE; col++) {
    board[WHITE_PAWN_START_ROW][col] = createPiece('pawn', 'white');
  }

  // Row 7: White back rank (rank 1)
  for (let col = 0; col < BOARD_SIZE; col++) {
    board[WHITE_BACK_RANK][col] = createPiece(BACK_RANK_ORDER[col], 'white');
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
    currentTurn: 'white' as PieceColor,
    castlingRights,
    enPassantTarget: null,
    status: 'active',
    moveHistory: [],
  };

  return gameState;
}