// bloom-deps:

export type Color = 'red' | 'black';
export type PieceType = 'general' | 'advisor' | 'elephant' | 'horse' | 'chariot' | 'cannon' | 'soldier';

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

export interface GameState {
  board: (Piece | null)[][];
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

export const RED_SIDE_ROWS = {
  min: 5,
  max: 9,
} as const;

export const BLACK_SIDE_ROWS = {
  min: 0,
  max: 4,
} as const;

export const RIVER = {
  blackLastRow: 4,
  redFirstRow: 5,
} as const;

export function createInitialBoard(): (Piece | null)[][] {
  const board: (Piece | null)[][] = Array.from({ length: ROWS }, () =>
    Array(COLS).fill(null)
  );

  // Black back rank (row 0)
  board[0][0] = { color: 'black', type: 'chariot' };
  board[0][1] = { color: 'black', type: 'horse' };
  board[0][2] = { color: 'black', type: 'elephant' };
  board[0][3] = { color: 'black', type: 'advisor' };
  board[0][4] = { color: 'black', type: 'general' };
  board[0][5] = { color: 'black', type: 'advisor' };
  board[0][6] = { color: 'black', type: 'elephant' };
  board[0][7] = { color: 'black', type: 'horse' };
  board[0][8] = { color: 'black', type: 'chariot' };

  // Black cannons (row 2)
  board[2][1] = { color: 'black', type: 'cannon' };
  board[2][7] = { color: 'black', type: 'cannon' };

  // Black soldiers (row 3)
  board[3][0] = { color: 'black', type: 'soldier' };
  board[3][2] = { color: 'black', type: 'soldier' };
  board[3][4] = { color: 'black', type: 'soldier' };
  board[3][6] = { color: 'black', type: 'soldier' };
  board[3][8] = { color: 'black', type: 'soldier' };

  // Red soldiers (row 6)
  board[6][0] = { color: 'red', type: 'soldier' };
  board[6][2] = { color: 'red', type: 'soldier' };
  board[6][4] = { color: 'red', type: 'soldier' };
  board[6][6] = { color: 'red', type: 'soldier' };
  board[6][8] = { color: 'red', type: 'soldier' };

  // Red cannons (row 7)
  board[7][1] = { color: 'red', type: 'cannon' };
  board[7][7] = { color: 'red', type: 'cannon' };

  // Red back rank (row 9)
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

export function createInitialGameState(): GameState {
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