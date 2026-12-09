// bloom-deps:

export enum Color {
  White = 'White',
  Black = 'Black'
}

export enum PieceType {
  King = 'King',
  Queen = 'Queen',
  Rook = 'Rook',
  Bishop = 'Bishop',
  Knight = 'Knight',
  Pawn = 'Pawn'
}

export interface Position {
  row: number;
  col: number;
}

export interface Piece {
  type: PieceType;
  color: Color;
}

export interface Move {
  from: Position;
  to: Position;
  isEnPassant?: boolean;
  isCastling?: boolean;
  isPromotion?: boolean;
}

export interface CastlingRights {
  whiteKingSide: boolean;
  whiteQueenSide: boolean;
  blackKingSide: boolean;
  blackQueenSide: boolean;
}

export interface BoardState {
  board: (Piece | null)[][];
  turn: Color;
  castlingRights: CastlingRights;
  enPassantTarget: Position | null;
  status: 'playing' | 'check' | 'checkmate' | 'stalemate';
}