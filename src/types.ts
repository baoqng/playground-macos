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
  Promotion = 'promotion',
  PromotionCapture = 'promotionCapture'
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
}

export type Square = Piece | null;

export type Board = Square[][];

export interface Move {
  from: Position;
  to: Position;
  piece: Piece;
  moveType: MoveType;
  capturedPiece?: Piece;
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
  castlingRights: CastlingRights;
  enPassantTarget: Position | null;
  halfMoveClock: number;
  fullMoveNumber: number;
  moveHistory: Move[];
  capturedPieces: Piece[];
  status: GameStatus;
  positionHistory: string[];
}

export type PositionKey = string;