// bloom-deps:

export enum Color {
  White = 'white',
  Black = 'black'
}

export enum PieceType {
  Pawn = 'pawn',
  Knight = 'knight',
  Bishop = 'bishop',
  Rook = 'rook',
  Queen = 'queen',
  King = 'king'
}

export enum GameStatus {
  Active = 'active',
  Check = 'check',
  Checkmate = 'checkmate',
  Stalemate = 'stalemate',
  DrawByRepetition = 'draw_by_repetition',
  DrawByFiftyMoveRule = 'draw_by_fifty_move_rule',
  DrawByInsufficientMaterial = 'draw_by_insufficient_material'
}

export interface Square {
  row: number;
  col: number;
}

export interface Piece {
  type: PieceType;
  color: Color;
}

export interface Move {
  from: Square;
  to: Square;
  piece: Piece;
  capturedPiece?: Piece;
  isEnPassant?: boolean;
  isCastling?: boolean;
  castlingSide?: 'kingside' | 'queenside';
  isPromotion?: boolean;
  promotionPiece?: PieceType;
  isCheck?: boolean;
  isCheckmate?: boolean;
  notation?: string;
}

export interface CastlingRights {
  whiteKingside: boolean;
  whiteQueenside: boolean;
  blackKingside: boolean;
  blackQueenside: boolean;
}

export type Board = (Piece | null)[][];

export interface GameState {
  board: Board;
  currentTurn: Color;
  status: GameStatus;
  castlingRights: CastlingRights;
  enPassantSquare: Square | null;
  halfMoveClock: number;
  fullMoveNumber: number;
  moveHistory: Move[];
  capturedPieces: Piece[];
  positionHistory: string[];
}

export const BOARD_SIZE: number = 8;

export const INITIAL_FEN: string =
  'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';