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

export enum MoveType {
  Normal = 'Normal',
  Castling = 'Castling',
  EnPassant = 'EnPassant',
  Promotion = 'Promotion'
}

export interface Move {
  from: Position;
  to: Position;
  moveType: MoveType;
  capturedPiece?: Piece | null;
  promotionPiece?: PieceType;
}

export enum GameStatus {
  Active = 'Active',
  Check = 'Check',
  Checkmate = 'Checkmate',
  Stalemate = 'Stalemate'
}

export interface CastlingRights {
  whiteKingside: boolean;
  whiteQueenside: boolean;
  blackKingside: boolean;
  blackQueenside: boolean;
}

export interface GameState {
  board: Board;
  currentTurn: Color;
  castlingRights: CastlingRights;
  enPassantTarget: Position | null;
  moveHistory: Move[];
  status: GameStatus;
}