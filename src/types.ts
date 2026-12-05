// bloom-deps:

export type PieceType = 'pawn' | 'rook' | 'knight' | 'bishop' | 'queen' | 'king';
export type PieceColor = 'white' | 'black';
export type GameStatusType = 'active' | 'check' | 'checkmate' | 'stalemate';

export interface Piece {
  type: PieceType;
  color: PieceColor;
}

export interface Position {
  row: number;
  col: number;
}

export interface Move {
  from: Position;
  to: Position;
  capturedPiece?: Piece | null;
  isEnPassant?: boolean;
  isCastling?: boolean;
  isPromotion?: boolean;
  promotionPiece?: PieceType;
}

export interface CastlingRights {
  whiteKingside: boolean;
  whiteQueenside: boolean;
  blackKingside: boolean;
  blackQueenside: boolean;
}

export type Board = (Piece | null)[][];

export interface GameState {
  board: Board;
  activeColor: PieceColor;
  castlingRights: CastlingRights;
  enPassantTarget: Position | null;
  moveHistory: Move[];
  status: GameStatusType;
}

export function createInitialBoard(): Board {
  // Initialize an 8x8 board filled with null
  const board: Board = Array.from({ length: 8 }, () =>
    Array.from({ length: 8 }, () => null)
  );

  // CONVENTION: row 0 = rank 8 (Black back rank), row 7 = rank 1 (White back rank)
  // Black occupies rows 0-1, White occupies rows 6-7

  // Helper to place a piece
  const place = (row: number, col: number, type: PieceType, color: PieceColor): void => {
    board[row][col] = { type, color };
  };

  // Back rank piece order (columns 0-7): rook, knight, bishop, queen, king, bishop, knight, rook
  const backRankOrder: PieceType[] = [
    'rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'
  ];

  // Black back rank — row 0
  for (let col = 0; col < 8; col++) {
    place(0, col, backRankOrder[col], 'black');
  }

  // Black pawns — row 1
  for (let col = 0; col < 8; col++) {
    place(1, col, 'pawn', 'black');
  }

  // White pawns — row 6
  for (let col = 0; col < 8; col++) {
    place(6, col, 'pawn', 'white');
  }

  // White back rank — row 7
  for (let col = 0; col < 8; col++) {
    place(7, col, backRankOrder[col], 'white');
  }

  return board;
}

export function createInitialGameState(): GameState {
  return {
    board: createInitialBoard(),
    // White always moves first on initial load
    activeColor: 'white',
    castlingRights: {
      whiteKingside: true,
      whiteQueenside: true,
      blackKingside: true,
      blackQueenside: true,
    },
    enPassantTarget: null,
    moveHistory: [],
    status: 'active',
  };
}