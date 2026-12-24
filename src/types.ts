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
}

export type Board = (Piece | null)[][];

export interface GameState {
  board: Board;
  activeColor: Color;
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  generalPositions: {
    red: Position;
    black: Position;
  };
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

export function createInitialBoard(): Board {
  const board: Board = Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => null)
  );

  // Row 0 — Black back rank
  board[0][0] = { color: 'black', type: 'chariot' };
  board[0][1] = { color: 'black', type: 'horse' };
  board[0][2] = { color: 'black', type: 'elephant' };
  board[0][3] = { color: 'black', type: 'advisor' };
  board[0][4] = { color: 'black', type: 'general' };
  board[0][5] = { color: 'black', type: 'advisor' };
  board[0][6] = { color: 'black', type: 'elephant' };
  board[0][7] = { color: 'black', type: 'horse' };
  board[0][8] = { color: 'black', type: 'chariot' };

  // Row 2 — Black cannons
  board[2][1] = { color: 'black', type: 'cannon' };
  board[2][7] = { color: 'black', type: 'cannon' };

  // Row 3 — Black soldiers
  board[3][0] = { color: 'black', type: 'soldier' };
  board[3][2] = { color: 'black', type: 'soldier' };
  board[3][4] = { color: 'black', type: 'soldier' };
  board[3][6] = { color: 'black', type: 'soldier' };
  board[3][8] = { color: 'black', type: 'soldier' };

  // Row 6 — Red soldiers
  board[6][0] = { color: 'red', type: 'soldier' };
  board[6][2] = { color: 'red', type: 'soldier' };
  board[6][4] = { color: 'red', type: 'soldier' };
  board[6][6] = { color: 'red', type: 'soldier' };
  board[6][8] = { color: 'red', type: 'soldier' };

  // Row 7 — Red cannons
  board[7][1] = { color: 'red', type: 'cannon' };
  board[7][7] = { color: 'red', type: 'cannon' };

  // Row 9 — Red back rank
  board[9][0] = { color: 'red', type: 'chariot' };
  board[9][1] = { color: 'red', type: 'horse' };
  board[9][2] = { color: 'red', type: 'elephant' };
  board[9][3] = { color: 'red', type: 'advisor' };
  board[9][4] = { color: 'red', type: 'general' };
  board[9][5] = { color: 'red', type: 'advisor' };
  board[9][6] = { color: 'red', type: 'elephant' };
  board[9][7] = { color: 'red', type: 'horse' };
  board[9][8] = { color: 'red', type: 'chariot' };

  return board;
}

export function createInitialState(): GameState {
  return {
    board: createInitialBoard(),
    activeColor: 'red',
    isCheck: false,
    isCheckmate: false,
    isStalemate: false,
    generalPositions: {
      red: { row: 9, col: 4 },
      black: { row: 0, col: 4 },
    },
  };
}

export function isInBounds(pos: Position): boolean {
  return pos.row >= 0 && pos.row <= 9 && pos.col >= 0 && pos.col <= 8;
}

export function posEqual(a: Position, b: Position): boolean {
  return a.row === b.row && a.col === b.col;
}