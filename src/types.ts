// bloom-deps:

export enum PieceType {
  King = 'king',
  Queen = 'queen',
  Rook = 'rook',
  Bishop = 'bishop',
  Knight = 'knight',
  Pawn = 'pawn'
}

export enum PieceColor {
  White = 'white',
  Black = 'black'
}

export enum MoveType {
  Normal = 'normal',
  Capture = 'capture',
  CastleKingside = 'castleKingside',
  CastleQueenside = 'castleQueenside',
  EnPassant = 'enPassant',
  PawnPromotion = 'pawnPromotion'
}

export enum GameStatus {
  Active = 'active',
  Check = 'check',
  Checkmate = 'checkmate',
  Stalemate = 'stalemate',
  DrawInsufficientMaterial = 'drawInsufficientMaterial',
  DrawThreefoldRepetition = 'drawThreefoldRepetition',
  DrawFiftyMoveRule = 'drawFiftyMoveRule'
}

export interface Position {
  row: number;
  col: number;
}

export interface Piece {
  type: PieceType;
  color: PieceColor;
  hasMoved: boolean;
}

export type Board = (Piece | null)[][];

export interface CastlingRights {
  whiteKingside: boolean;
  whiteQueenside: boolean;
  blackKingside: boolean;
  blackQueenside: boolean;
}

export interface Move {
  from: Position;
  to: Position;
  piece: Piece;
  moveType: MoveType;
  capturedPiece?: Piece;
  promotionPiece?: PieceType;
  notation?: string;
}

export interface GameState {
  board: Board;
  currentTurn: PieceColor;
  castlingRights: CastlingRights;
  enPassantTarget: Position | null;
  halfMoveClock: number;
  fullMoveNumber: number;
  moveHistory: Move[];
  capturedPieces: Piece[];
  status: GameStatus;
  positionHistory: string[];
}

export type OptionalPiece = Piece | null;

export type SquareColor = 'light' | 'dark';

export type PromotionPieceType =
  | PieceType.Queen
  | PieceType.Rook
  | PieceType.Bishop
  | PieceType.Knight;

export type PlayerColor = PieceColor.White | PieceColor.Black;

export interface SquareInfo {
  position: Position;
  piece: Piece | null;
  squareColor: SquareColor;
  isHighlighted: boolean;
  isSelected: boolean;
  isLastMove: boolean;
  isInCheck: boolean;
}

export interface GameResult {
  status: GameStatus;
  winner: PieceColor | null;
}

export type MoveValidator = (
  board: Board,
  from: Position,
  to: Position,
  gameState: GameState
) => boolean;

export type BoardRow = (Piece | null)[];

export interface PieceCount {
  [PieceType.King]: number;
  [PieceType.Queen]: number;
  [PieceType.Rook]: number;
  [PieceType.Bishop]: number;
  [PieceType.Knight]: number;
  [PieceType.Pawn]: number;
}

export interface MaterialCount {
  white: PieceCount;
  black: PieceCount;
}