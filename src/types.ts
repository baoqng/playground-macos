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
  isEnPassant?: boolean;
  isCastling?: boolean;
  isPromotion?: boolean;
  capturedPiecePos?: Position;
}

export type BoardState = (Piece | null)[][];

export enum GameStatus {
  Active = 'Active',
  Check = 'Check',
  Checkmate = 'Checkmate',
  Stalemate = 'Stalemate'
}

export interface CastlingRights {
  whiteKingSide: boolean;
  whiteQueenSide: boolean;
  blackKingSide: boolean;
  blackQueenSide: boolean;
}

export interface GameState {
  board: BoardState;
  currentTurn: Color;
  moveHistory: Move[];
  castlingRights: CastlingRights;
  halfMoveClock: number;
  status: GameStatus;
}