// bloom-deps:

export enum Color {
  RED = 'red',
  BLACK = 'black'
}

export enum PieceType {
  GENERAL = 'general',
  ADVISOR = 'advisor',
  ELEPHANT = 'elephant',
  HORSE = 'horse',
  CHARIOT = 'chariot',
  CANNON = 'cannon',
  SOLDIER = 'soldier'
}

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
  captured?: Piece | null;
}

export interface GameState {
  board: Board;
  activeColor: Color;
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  gameOver: boolean;
  selectedPosition: Position | null;
  legalMovesForSelected: Position[];
  generalInCheckPosition: Position | null;
}