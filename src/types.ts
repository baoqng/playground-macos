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
  type: PieceType;
  color: Color;
}

export interface Position {
  row: number;
  col: number;
}

export interface Move {
  from: Position;
  to: Position;
}

export type Board = (Piece | null)[][];

export interface GameState {
  board: Board;
  activeColor: Color;
  isCheck: boolean;
  isGameOver: boolean;
  winner: Color | null;
  gameOverReason: 'checkmate' | 'stalemate' | null;
}

export const BOARD_ROWS = 10 as const;
export const BOARD_COLS = 9 as const;

export const PALACE_COL_MIN = 3 as const;
export const PALACE_COL_MAX = 5 as const;

export const RED_PALACE_ROW_MIN = 0 as const;
export const RED_PALACE_ROW_MAX = 2 as const;

export const BLACK_PALACE_ROW_MIN = 7 as const;
export const BLACK_PALACE_ROW_MAX = 9 as const;

export const RED_RIVER_MAX = 4 as const;
export const BLACK_RIVER_MIN = 5 as const;