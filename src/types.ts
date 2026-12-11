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

export interface Piece {
  color: Color;
  type: PieceType;
}

export interface Position {
  row: number;
  col: number;
}

export interface Move {
  from: Position;
  to: Position;
  captured?: Piece;
}

export type Board = (Piece | null)[][];

export interface GameState {
  board: Board;
  activeColor: Color;
  gameOver: boolean;
  winner: Color | null;
  inCheck: boolean;
  statusMessage: string;
}

export const ROWS = 10 as const;
export const COLS = 9 as const;

export const PALACE_COL_MIN = 3 as const;
export const PALACE_COL_MAX = 5 as const;

export const RED_PALACE_ROW_MIN = 7 as const;
export const RED_PALACE_ROW_MAX = 9 as const;

export const BLACK_PALACE_ROW_MIN = 0 as const;
export const BLACK_PALACE_ROW_MAX = 2 as const;

export const RED_RIVER_ROWS: number[] = [0, 1, 2, 3, 4];
export const BLACK_RIVER_ROWS: number[] = [5, 6, 7, 8, 9];