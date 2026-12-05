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

export interface Piece {
  type: PieceType;
  color: Color;
  hasMoved: boolean;
}

export interface Position {
  row: number;
  col: number;
}

export interface Move {
  from: Position;
  to: Position;
  captured: Piece | null;
  promotion: PieceType | null;
  isCastling: boolean;
  isEnPassant: boolean;
}

export enum GameStatus {
  Active = 'Active',
  Check = 'Check',
  Checkmate = 'Checkmate',
  Stalemate = 'Stalemate',
  Draw = 'Draw'
}

export interface GameState {
  board: (Piece | null)[][];
  currentPlayer: Color;
  moveHistory: Move[];
  capturedPieces: Piece[];
  status: GameStatus;
  enPassantTarget: Position | null;
  halfMoveClock: number;
  fullMoveNumber: number;
}