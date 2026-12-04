// bloom-deps:

export type PieceType = 'pawn' | 'rook' | 'knight' | 'bishop' | 'queen' | 'king';
export type Color = 'white' | 'black';

export interface Position {
  row: number;
  col: number;
}

export interface Piece {
  type: PieceType;
  color: Color;
}

export type Square = Piece | null;
export type Board = Square[][];

export interface CastlingRights {
  whiteKingside: boolean;
  whiteQueenside: boolean;
  blackKingside: boolean;
  blackQueenside: boolean;
}

export interface Move {
  from: Position;
  to: Position;
  capturedPiece?: Piece;
  isCastling?: boolean;
  isEnPassant?: boolean;
  isPromotion?: boolean;
  promotionPiece?: PieceType;
}

export interface GameState {
  board: Board;
  activeColor: Color;
  castlingRights: CastlingRights;
  enPassantTarget: Position | null;
  moveHistory: Move[];
}

// CONVENTION: row 0 = rank 8 (Black back rank), row 7 = rank 1 (White back rank)
// Black occupies rows 0-1, White occupies rows 6-7

export function createInitialBoard(): Board {
  // Initialize 8x8 board with null squares
  const board: Board = Array.from({ length: 8 }, () =>
    Array.from({ length: 8 }, () => null)
  );

  const backRankOrder: PieceType[] = [
    'rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook',
  ];

  // Black back rank — row 0
  for (let col = 0; col < 8; col++) {
    board[0][col] = { type: backRankOrder[col], color: 'black' };
  }

  // Black pawns — row 1
  for (let col = 0; col < 8; col++) {
    board[1][col] = { type: 'pawn', color: 'black' };
  }

  // Rows 2–5 remain empty (null)

  // White pawns — row 6
  for (let col = 0; col < 8; col++) {
    board[6][col] = { type: 'pawn', color: 'white' };
  }

  // White back rank — row 7
  for (let col = 0; col < 8; col++) {
    board[7][col] = { type: backRankOrder[col], color: 'white' };
  }

  return board;
}

export function createInitialGameState(): GameState {
  return {
    board: createInitialBoard(),
    activeColor: 'white',
    castlingRights: {
      whiteKingside: true,
      whiteQueenside: true,
      blackKingside: true,
      blackQueenside: true,
    },
    enPassantTarget: null,
    moveHistory: [],
  };
}