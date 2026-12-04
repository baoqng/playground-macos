// bloom-deps:

export enum PieceType {
  King = 'King',
  Queen = 'Queen',
  Rook = 'Rook',
  Bishop = 'Bishop',
  Knight = 'Knight',
  Pawn = 'Pawn'
}

export enum Color {
  White = 'White',
  Black = 'Black'
}

export interface Position {
  row: number;
  col: number;
}

export interface Piece {
  type: PieceType;
  color: Color;
  hasMoved: boolean;
}

export type Square = Piece | null;

export type Board = Square[][];

export interface Move {
  from: Position;
  to: Position;
  captured?: Piece;
  promotion?: PieceType;
  isCastling?: boolean;
  isEnPassant?: boolean;
}

export enum GameStatus {
  Active = 'Active',
  Check = 'Check',
  Checkmate = 'Checkmate',
  Stalemate = 'Stalemate',
  Draw = 'Draw'
}

export interface GameState {
  board: Board;
  currentTurn: Color;
  moveHistory: Move[];
  capturedPieces: Piece[];
  status: GameStatus;
  enPassantTarget: Position | null;
  halfMoveClock: number;
  fullMoveNumber: number;
}