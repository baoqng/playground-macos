// bloom-deps:

export enum PieceColor {
  WHITE = 'WHITE',
  BLACK = 'BLACK'
}

export enum PieceType {
  PAWN = 'PAWN',
  ROOK = 'ROOK',
  KNIGHT = 'KNIGHT',
  BISHOP = 'BISHOP',
  QUEEN = 'QUEEN',
  KING = 'KING'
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

export enum MoveType {
  NORMAL = 'NORMAL',
  DOUBLE_PAWN = 'DOUBLE_PAWN',
  EN_PASSANT = 'EN_PASSANT',
  CASTLING_KINGSIDE = 'CASTLING_KINGSIDE',
  CASTLING_QUEENSIDE = 'CASTLING_QUEENSIDE',
  PROMOTION = 'PROMOTION'
}

export interface Move {
  from: Position;
  to: Position;
  type: MoveType;
  capturedPiece?: Piece;
  promotionType?: PieceType;
}

export enum GameStatus {
  ONGOING = 'ONGOING',
  CHECK = 'CHECK',
  CHECKMATE = 'CHECKMATE',
  STALEMATE = 'STALEMATE'
}

export interface GameState {
  board: Board;
  currentTurn: PieceColor;
  moveHistory: Move[];
  status: GameStatus;
  selectedPosition: Position | null;
  legalMovesForSelected: Move[];
  whiteKingMoved: boolean;
  blackKingMoved: boolean;
  whiteRookKingsideMoved: boolean;
  whiteRookQueensideMoved: boolean;
  blackRookKingsideMoved: boolean;
  blackRookQueensideMoved: boolean;
}