// bloom-deps:

export enum Color {
  White = 'White',
  Black = 'Black'
}

export enum PieceType {
  Pawn = 'Pawn',
  Rook = 'Rook',
  Knight = 'Knight',
  Bishop = 'Bishop',
  Queen = 'Queen',
  King = 'King'
}

export interface Piece {
  type: PieceType;
  color: Color;
}

export interface Position {
  row: number;
  col: number;
}

export interface Move {
  from: Position;
  to: Position;
  captured?: Piece;
  promotion?: PieceType;
  enPassant?: boolean;
  castling?: 'kingside' | 'queenside';
}

export enum GameStatus {
  Active = 'Active',
  Check = 'Check',
  Checkmate = 'Checkmate',
  Stalemate = 'Stalemate'
}

export type Board = (Piece | null)[][];

export interface CastlingRights {
  whiteKingside: boolean;
  whiteQueenside: boolean;
  blackKingside: boolean;
  blackQueenside: boolean;
}

export interface GameContext {
  currentTurn: Color;
  castlingRights: CastlingRights;
  enPassantTarget: Position | null;
  moveHistory: Move[];
}