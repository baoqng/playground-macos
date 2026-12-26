// bloom-deps:

export type Color = 'red' | 'black';

export type PieceType =
  | 'general'
  | 'advisor'
  | 'elephant'
  | 'horse'
  | 'chariot'
  | 'cannon'
  | 'soldier';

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
}

export interface GameState {
  board: Board;
  activeColor: Color;
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  selectedPosition: Position | null;
  legalMovesForSelected: Position[];
}

export const ROWS = 10 as const;

export const COLS = 9 as const;

export const RED_PALACE = {
  rowMin: 7,
  rowMax: 9,
  colMin: 3,
  colMax: 5,
} as const;

export const BLACK_PALACE = {
  rowMin: 0,
  rowMax: 2,
  colMin: 3,
  colMax: 5,
} as const;