// bloom-deps:

export type PieceType = 'pawn' | 'rook' | 'knight' | 'bishop' | 'queen' | 'king';
export type PieceColor = 'white' | 'black';
export type MoveType = 'normal' | 'capture' | 'castleKingside' | 'castleQueenside' | 'enPassant' | 'promotion';
export type GameStatus = 'active' | 'check' | 'checkmate' | 'stalemate' | 'draw';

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
  capturedPiece?: Piece;
  moveType: MoveType;
  promotionPiece?: PieceType;
}

export interface GameState {
  board: Board;
  currentTurn: PieceColor;
  status: GameStatus;
  castlingRights: CastlingRights;
  enPassantTarget: Position | null;
  moveHistory: Move[];
  capturedPieces: { white: Piece[]; black: Piece[] };
  halfMoveClock: number;
  fullMoveNumber: number;
}