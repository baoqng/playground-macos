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
}

export type Board = (Piece | null)[][];

export interface GameState {
  board: Board;
  activeColor: Color;
  gameOver: boolean;
  gameResult: string | null;
  redInCheck: boolean;
  blackInCheck: boolean;
}

export const ROWS = 10 as const;
export const COLS = 9 as const;

export const RED_PALACE = { rowMin: 7, rowMax: 9, colMin: 3, colMax: 5 } as const;
export const BLACK_PALACE = { rowMin: 0, rowMax: 2, colMin: 3, colMax: 5 } as const;

export function createInitialBoard(): Board {
  const board: Board = Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => null)
  );

  const backRankTypes: PieceType[] = [
    'chariot', 'horse', 'elephant', 'advisor', 'general', 'advisor', 'elephant', 'horse', 'chariot'
  ];

  // Row 0: Black back rank
  for (let col = 0; col < COLS; col++) {
    board[0][col] = { color: 'black', type: backRankTypes[col] };
  }

  // Row 2: Black cannons
  board[2][1] = { color: 'black', type: 'cannon' };
  board[2][7] = { color: 'black', type: 'cannon' };

  // Row 3: Black soldiers
  board[3][0] = { color: 'black', type: 'soldier' };
  board[3][2] = { color: 'black', type: 'soldier' };
  board[3][4] = { color: 'black', type: 'soldier' };
  board[3][6] = { color: 'black', type: 'soldier' };
  board[3][8] = { color: 'black', type: 'soldier' };

  // Rows 1, 4, 5 are all null (already initialized)

  // Row 6: Red soldiers
  board[6][0] = { color: 'red', type: 'soldier' };
  board[6][2] = { color: 'red', type: 'soldier' };
  board[6][4] = { color: 'red', type: 'soldier' };
  board[6][6] = { color: 'red', type: 'soldier' };
  board[6][8] = { color: 'red', type: 'soldier' };

  // Row 7: Red cannons
  board[7][1] = { color: 'red', type: 'cannon' };
  board[7][7] = { color: 'red', type: 'cannon' };

  // Row 8: all null (already initialized)

  // Row 9: Red back rank
  for (let col = 0; col < COLS; col++) {
    board[9][col] = { color: 'red', type: backRankTypes[col] };
  }

  return board;
}

export function createInitialState(): GameState {
  return {
    board: createInitialBoard(),
    activeColor: 'red',
    gameOver: false,
    gameResult: null,
    redInCheck: false,
    blackInCheck: false,
  };
}