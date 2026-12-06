// bloom-deps:

export type Color = 'white' | 'black';

export type PieceType = 'pawn' | 'knight' | 'bishop' | 'rook' | 'queen' | 'king';

export interface Piece {
  type: PieceType;
  color: Color;
}

export interface Square {
  row: number;
  col: number;
}

export interface Move {
  from: Square;
  to: Square;
  promotion?: PieceType;
  isCastling?: boolean;
  isEnPassant?: boolean;
  capturedPiece?: Piece;
}

export type BoardState = (Piece | null)[][];

export interface CastlingRights {
  whiteKingside: boolean;
  whiteQueenside: boolean;
  blackKingside: boolean;
  blackQueenside: boolean;
}

export type GameStatus =
  | 'playing'
  | 'check'
  | 'checkmate'
  | 'stalemate'
  | 'draw-threefold'
  | 'draw-fifty-move'
  | 'draw-insufficient-material';

export interface GameState {
  board: BoardState;
  currentTurn: Color;
  castlingRights: CastlingRights;
  enPassantTarget: Square | null;
  halfMoveClock: number;
  fullMoveNumber: number;
  capturedPieces: Piece[];
  moveHistory: string[];
  positionHistory: string[];
  status: GameStatus;
}