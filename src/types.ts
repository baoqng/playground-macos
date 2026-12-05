// bloom-deps:

export type Color = 'white' | 'black';

export type PieceType = 'pawn' | 'rook' | 'knight' | 'bishop' | 'queen' | 'king';

export interface Piece {
  type: PieceType;
  color: Color;
}

export interface Position {
  row: number;
  col: number;
}

export type Board = (Piece | null)[][];

export interface Move {
  from: Position;
  to: Position;
  promotion?: PieceType;
  isCastling?: boolean;
  isEnPassant?: boolean;
}

export interface CastlingRights {
  whiteKingside: boolean;
  whiteQueenside: boolean;
  blackKingside: boolean;
  blackQueenside: boolean;
}

export type GameStatus = 'playing' | 'checkmate' | 'stalemate';

export interface GameState {
  board: Board;
  activeColor: Color;
  castlingRights: CastlingRights;
  enPassantTarget: Position | null;
  moveHistory: Move[];
  status: GameStatus;
}

export function createInitialBoard(): Board {
  // Create an 8x8 board filled with null
  const board: Board = Array.from({ length: 8 }, () => Array(8).fill(null));

  // Helper to place a piece
  const place = (row: number, col: number, type: PieceType, color: Color): void => {
    board[row][col] = { type, color };
  };

  // Black back rank — row 0 (rank 8)
  const blackBackRank: PieceType[] = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];
  for (let col = 0; col < 8; col++) {
    place(0, col, blackBackRank[col], 'black');
  }

  // Black pawns — row 1
  for (let col = 0; col < 8; col++) {
    place(1, col, 'pawn', 'black');
  }

  // White pawns — row 6
  for (let col = 0; col < 8; col++) {
    place(6, col, 'pawn', 'white');
  }

  // White back rank — row 7 (rank 1)
  const whiteBackRank: PieceType[] = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];
  for (let col = 0; col < 8; col++) {
    place(7, col, whiteBackRank[col], 'white');
  }

  return board;
}