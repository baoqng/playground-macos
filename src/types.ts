// bloom-deps:

export enum PieceColor {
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

export enum MoveType {
  Normal = 'Normal',
  Capture = 'Capture',
  CastleKingside = 'CastleKingside',
  CastleQueenside = 'CastleQueenside',
  EnPassant = 'EnPassant',
  PawnPromotion = 'PawnPromotion'
}

export enum GameStatus {
  Ongoing = 'Ongoing',
  Check = 'Check',
  Checkmate = 'Checkmate',
  Stalemate = 'Stalemate',
  Draw = 'Draw'
}

export interface Position {
  row: number;
  col: number;
}

export interface Piece {
  type: PieceType;
  color: PieceColor;
}

export type Board = (Piece | null)[][];

export interface Move {
  from: Position;
  to: Position;
  piece: Piece;
  moveType: MoveType;
  capturedPiece?: Piece | null;
  promotionPiece?: PieceType;
}

export interface CastlingRights {
  whiteKingside: boolean;
  whiteQueenside: boolean;
  blackKingside: boolean;
  blackQueenside: boolean;
}

export interface GameState {
  board: Board;
  currentTurn: PieceColor;
  status: GameStatus;
  moveHistory: Move[];
  capturedPieces: Piece[];
  castlingRights: CastlingRights;
  enPassantTarget: Position | null;
  halfMoveClock: number;
  fullMoveNumber: number;
}