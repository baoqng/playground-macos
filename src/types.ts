// bloom-deps:

export type Color = 'white' | 'black';
export type PieceType = 'king' | 'queen' | 'rook' | 'bishop' | 'knight' | 'pawn';

export interface Piece {
  type: PieceType;
  color: Color;
}

export type Board = (Piece | null)[][];

export interface Move {
  fromRow: number;
  fromCol: number;
  toRow: number;
  toCol: number;
  isEnPassant?: boolean;
  isCastling?: boolean;
  isPromotion?: boolean;
  capturedPiece?: Piece | null;
}

export interface CastlingRights {
  whiteKingside: boolean;
  whiteQueenside: boolean;
  blackKingside: boolean;
  blackQueenside: boolean;
}

export interface GameState {
  board: Board;
  activeColor: Color;
  castlingRights: CastlingRights;
  enPassantTarget: { row: number; col: number } | null;
  moveHistory: Move[];
  capturedPieces: Piece[];
  status: 'playing' | 'check' | 'checkmate' | 'stalemate';
}

export const PIECE_UNICODE: Record<Color, Record<PieceType, string>> = {
  white: {
    king: '♔',
    queen: '♕',
    rook: '♖',
    bishop: '♗',
    knight: '♘',
    pawn: '♙',
  },
  black: {
    king: '♚',
    queen: '♛',
    rook: '♜',
    bishop: '♝',
    knight: '♞',
    pawn: '♟',
  },
};

export function createInitialBoard(): Board {
  const board: Board = Array.from({ length: 8 }, () => Array(8).fill(null));

  const backRankOrder: PieceType[] = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];

  // Row 0: black back rank
  for (let col = 0; col < 8; col++) {
    board[0][col] = { type: backRankOrder[col], color: 'black' };
  }

  // Row 1: black pawns
  for (let col = 0; col < 8; col++) {
    board[1][col] = { type: 'pawn', color: 'black' };
  }

  // Rows 2–5: empty (already null)

  // Row 6: white pawns
  for (let col = 0; col < 8; col++) {
    board[6][col] = { type: 'pawn', color: 'white' };
  }

  // Row 7: white back rank
  for (let col = 0; col < 8; col++) {
    board[7][col] = { type: backRankOrder[col], color: 'white' };
  }

  return board;
}

export function createInitialState(): GameState {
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
    capturedPieces: [],
    status: 'playing',
  };
}

export const SQUARE_COLORS: { getColor: (row: number, col: number) => 'light' | 'dark' } = {
  getColor: (row: number, col: number): 'light' | 'dark' => {
    return (row + col) % 2 === 0 ? 'light' : 'dark';
  },
};