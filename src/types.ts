// bloom-deps:

export type Color = 'white' | 'black';
export type PieceType = 'pawn' | 'rook' | 'knight' | 'bishop' | 'queen' | 'king';

export interface Piece {
  color: Color;
  type: PieceType;
}

export type Board = (Piece | null)[][];

export interface Move {
  from: { row: number; col: number };
  to: { row: number; col: number };
  isEnPassant?: boolean;
  isCastling?: boolean;
  isPromotion?: boolean;
}

export interface CastlingRights {
  whiteKingside: boolean;
  whiteQueenside: boolean;
  blackKingside: boolean;
  blackQueenside: boolean;
}

export interface GameState {
  board: Board;
  turn: Color;
  castlingRights: CastlingRights;
  enPassantTarget: { row: number; col: number } | null;
  status: 'playing' | 'check' | 'checkmate' | 'stalemate';
}

export interface Square {
  row: number;
  col: number;
}