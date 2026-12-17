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

export type BoardType = (Piece | null)[][];

export interface GameState {
  board: BoardType;
  activeColor: Color;
  gameOver: boolean;
  gameOverMessage: string;
  inCheck: Color | null;
}

// Palace boundaries
export const BLACK_PALACE_ROW_MIN = 0;
export const BLACK_PALACE_ROW_MAX = 2;
export const BLACK_PALACE_COL_MIN = 3;
export const BLACK_PALACE_COL_MAX = 5;

export const RED_PALACE_ROW_MIN = 7;
export const RED_PALACE_ROW_MAX = 9;
export const RED_PALACE_COL_MIN = 3;
export const RED_PALACE_COL_MAX = 5;

// River boundaries
export const BLACK_SIDE_ROW_MIN = 0;
export const BLACK_SIDE_ROW_MAX = 4;
export const RED_SIDE_ROW_MIN = 5;
export const RED_SIDE_ROW_MAX = 9;

// Board dimensions
export const BOARD_ROWS = 10;
export const BOARD_COLS = 9;

function b(type: PieceType): Piece {
  return { type, color: 'black' };
}

function r(type: PieceType): Piece {
  return { type, color: 'red' };
}

export const INITIAL_BOARD: BoardType = [
  // Row 0: Black back rank
  [
    b('chariot'),
    b('horse'),
    b('elephant'),
    b('advisor'),
    b('general'),
    b('advisor'),
    b('elephant'),
    b('horse'),
    b('chariot'),
  ],
  // Row 1: all null
  [null, null, null, null, null, null, null, null, null],
  // Row 2: Black cannons
  [null, b('cannon'), null, null, null, null, null, b('cannon'), null],
  // Row 3: Black soldiers
  [
    b('soldier'),
    null,
    b('soldier'),
    null,
    b('soldier'),
    null,
    b('soldier'),
    null,
    b('soldier'),
  ],
  // Row 4: all null
  [null, null, null, null, null, null, null, null, null],
  // Row 5: all null
  [null, null, null, null, null, null, null, null, null],
  // Row 6: Red soldiers
  [
    r('soldier'),
    null,
    r('soldier'),
    null,
    r('soldier'),
    null,
    r('soldier'),
    null,
    r('soldier'),
  ],
  // Row 7: Red cannons
  [null, r('cannon'), null, null, null, null, null, r('cannon'), null],
  // Row 8: all null
  [null, null, null, null, null, null, null, null, null],
  // Row 9: Red back rank
  [
    r('chariot'),
    r('horse'),
    r('elephant'),
    r('advisor'),
    r('general'),
    r('advisor'),
    r('elephant'),
    r('horse'),
    r('chariot'),
  ],
];

export function cloneBoard(board: BoardType): BoardType {
  return board.map((row) => row.slice());
}

export function createInitialState(): GameState {
  return {
    board: cloneBoard(INITIAL_BOARD),
    activeColor: 'red',
    gameOver: false,
    gameOverMessage: '',
    inCheck: null,
  };
}