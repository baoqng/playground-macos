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

export interface Square {
  row: number;
  col: number;
}

export interface Piece {
  type: PieceType;
  color: Color;
}

export interface Move {
  from: Square;
  to: Square;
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

export interface BoardState {
  board: (Piece | null)[][];
  activeColor: Color;
  castlingRights: CastlingRights;
  enPassantTarget: Square | null;
  halfMoveClock: number;
  fullMoveNumber: number;
  moveHistory: Move[];
}