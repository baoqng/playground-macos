// bloom-deps:

export type Color = 'white' | 'black';

export type PieceType = 'pawn' | 'knight' | 'bishop' | 'rook' | 'queen' | 'king';

export interface Position {
  row: number;
  col: number;
}

export interface Piece {
  type: PieceType;
  color: Color;
}

export type Board = (Piece | null)[][];

export interface Move {
  from: Position;
  to: Position;
  capture?: Piece | null;
  isEnPassant?: boolean;
  isCastling?: boolean;
  castlingSide?: 'kingside' | 'queenside';
  isPromotion?: boolean;
  promotionPiece?: PieceType;
  isDoublePawnPush?: boolean;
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
  capturedPieces: Piece[];
  moveHistory: string[];
  halfMoveClock: number;
  fullMoveNumber: number;
  positionHistory: string[];
}

export type GameStatus =
  | 'playing'
  | 'check'
  | 'checkmate'
  | 'stalemate'
  | 'draw_fifty_move'
  | 'draw_threefold_repetition';

export type BoardState = Board;