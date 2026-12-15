// bloom-deps:

export type Color = 'red' | 'black';

export type PieceType = 'general' | 'advisor' | 'elephant' | 'horse' | 'chariot' | 'cannon' | 'soldier';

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
  isCheckmate: boolean;
  isStalemate: boolean;
  checkedGeneralPos: Position | null;
  gameOver: boolean;
}

export const ROWS = 10 as const;

export const COLS = 9 as const;

export const PALACE_COLS: number[] = [3, 4, 5];

export const RED_PALACE_ROWS: number[] = [7, 8, 9];

export const BLACK_PALACE_ROWS: number[] = [0, 1, 2];

export const RED_SIDE_ROWS: number[] = [5, 6, 7, 8, 9];

export const BLACK_SIDE_ROWS: number[] = [0, 1, 2, 3, 4];