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
  checkedGeneralPos: Position | null;
  isCheckmate: boolean;
  isStalemate: boolean;
  gameOver: boolean;
  winner: Color | null;
}

export const BOARD_ROWS: 10 = 10;
export const BOARD_COLS: 9 = 9;

export const RED_PALACE_ROWS: number[] = [7, 8, 9];
export const RED_PALACE_COLS: number[] = [3, 4, 5];

export const BLACK_PALACE_ROWS: number[] = [0, 1, 2];
export const BLACK_PALACE_COLS: number[] = [3, 4, 5];

export const RED_SIDE_ROWS: number[] = [5, 6, 7, 8, 9];
export const BLACK_SIDE_ROWS: number[] = [0, 1, 2, 3, 4];