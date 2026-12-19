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

export interface GameState {
  board: (Piece | null)[][];
  activeColor: Color;
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  gameOver: boolean;
  winner: Color | null;
}

export const BOARD_ROWS = 10 as const;
export const BOARD_COLS = 9 as const;

export function createInitialBoard(): (Piece | null)[][] {
  const board: (Piece | null)[][] = Array.from({ length: BOARD_ROWS }, () =>
    Array(BOARD_COLS).fill(null)
  );

  const backRankTypes: PieceType[] = [
    'chariot',
    'horse',
    'elephant',
    'advisor',
    'general',
    'advisor',
    'elephant',
    'horse',
    'chariot',
  ];

  // Row 0: Black back rank
  for (let col = 0; col < BOARD_COLS; col++) {
    board[0][col] = { type: backRankTypes[col], color: 'black' };
  }

  // Row 2: Black cannons
  board[2][1] = { type: 'cannon', color: 'black' };
  board[2][7] = { type: 'cannon', color: 'black' };

  // Row 3: Black soldiers
  board[3][0] = { type: 'soldier', color: 'black' };
  board[3][2] = { type: 'soldier', color: 'black' };
  board[3][4] = { type: 'soldier', color: 'black' };
  board[3][6] = { type: 'soldier', color: 'black' };
  board[3][8] = { type: 'soldier', color: 'black' };

  // Row 6: Red soldiers
  board[6][0] = { type: 'soldier', color: 'red' };
  board[6][2] = { type: 'soldier', color: 'red' };
  board[6][4] = { type: 'soldier', color: 'red' };
  board[6][6] = { type: 'soldier', color: 'red' };
  board[6][8] = { type: 'soldier', color: 'red' };

  // Row 7: Red cannons
  board[7][1] = { type: 'cannon', color: 'red' };
  board[7][7] = { type: 'cannon', color: 'red' };

  // Row 9: Red back rank
  for (let col = 0; col < BOARD_COLS; col++) {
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