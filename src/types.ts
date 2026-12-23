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
  gameOver: boolean;
  winner: Color | null;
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

  // Row 0: Black back rank
  const backRankTypes: PieceType[] = [
    'chariot', 'horse', 'elephant', 'advisor', 'general', 'advisor', 'elephant', 'horse', 'chariot',
  ];
  for (let col = 0; col < COLS; col++) {
    board[0][col] = { type: backRankTypes[col], color: 'black' };
  }

  // Row 2: Black cannons at cols 1 and 7
  board[2][1] = { type: 'cannon', color: 'black' };
  board[2][7] = { type: 'cannon', color: 'black' };

  // Row 3: Black soldiers at cols 0, 2, 4, 6, 8
  for (const col of [0, 2, 4, 6, 8]) {
    board[3][col] = { type: 'soldier', color: 'black' };
  }

  // Row 6: Red soldiers at cols 0, 2, 4, 6, 8
  for (const col of [0, 2, 4, 6, 8]) {
    board[6][col] = { type: 'soldier', color: 'red' };
  }

  // Row 7: Red cannons at cols 1 and 7
  board[7][1] = { type: 'cannon', color: 'red' };
  board[7][7] = { type: 'cannon', color: 'red' };

  // Row 9: Red back rank
  for (let col = 0; col < COLS; col++) {
    board[9][col] = { type: backRankTypes[col], color: 'red' };
  }

  return board;
}

export function createInitialState(): GameState {
  return {
    board: createInitialBoard(),
    activeColor: 'red',
    isCheck: false,
    isCheckmate: false,
    isStalemate: false,
    gameOver: false,
    winner: null,
  };
}