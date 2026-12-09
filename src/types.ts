// bloom-deps:

export type PieceColor = 'white' | 'black';

export type PieceType = 'pawn' | 'rook' | 'knight' | 'bishop' | 'queen' | 'king';

export interface Piece {
  type: PieceType;
  color: PieceColor;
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

export type Board = (Piece | null)[][];

export interface CastlingRights {
  white: { kingSide: boolean; queenSide: boolean };
  black: { kingSide: boolean; queenSide: boolean };
}

export interface GameState {
  board: Board;
  currentTurn: PieceColor;
  enPassantTarget: Position | null;
  castlingRights: CastlingRights;
  gameOver: boolean;
  result: string | null;
}