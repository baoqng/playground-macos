// bloom-deps:

export type Color = 'white' | 'black';

export type PieceType = 'pawn' | 'rook' | 'knight' | 'bishop' | 'queen' | 'king';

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

export type MoveType =
  | 'normal'
  | 'capture'
  | 'castleKingside'
  | 'castleQueenside'
  | 'enPassant'
  | 'promotion';

export interface Move {
  from: Position;
  to: Position;
  piece: Piece;
  capturedPiece: Piece | null;
  moveType: MoveType;
  promotionPiece?: PieceType;
}

export type GameStatus =
  | 'active'
  | 'check'
  | 'checkmate'
  | 'stalemate'
  | 'draw_insufficient_material'
  | 'draw_fifty_move'
  | 'draw_threefold_repetition';

export interface CapturedPieces {
  white: Piece[];
  black: Piece[];
}

export interface GameState {
  board: Board;
  currentTurn: Color;
  status: GameStatus;
  moveHistory: Move[];
  capturedPieces: CapturedPieces;
  selectedPosition: Position | null;
  legalMovesForSelected: Move[];
  enPassantTarget: Position | null;
  halfMoveClock: number;
  fullMoveNumber: number;
  positionHistory: string[];
}