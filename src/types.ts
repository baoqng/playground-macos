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
  capture?: boolean;
  enPassant?: boolean;
  castling?: 'kingside' | 'queenside';
  promotion?: PieceType;
}

export interface CastlingRights {
  whiteKingside: boolean;
  whiteQueenside: boolean;
  blackKingside: boolean;
  blackQueenside: boolean;
}

export interface BoardState {
  board: (Piece | null)[][];
  activeColor: Color;
  castlingRights: CastlingRights;
  enPassantTarget: Square | null;
  moveHistory: Move[];
}

export enum GameStatus {
  Playing = 'playing',
  Check = 'check',
  Checkmate = 'checkmate',
  Stalemate = 'stalemate'
}