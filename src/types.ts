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

export function createInitialBoard(): (Piece | null)[][] {
  const board: (Piece | null)[][] = Array.from({ length: ROWS }, () =>
    Array(COLS).fill(null)
  );

  const backRank: PieceType[] = [
    'chariot', 'horse', 'elephant', 'advisor', 'general', 'advisor', 'elephant', 'horse', 'chariot'
  ];

  // Row 0: Black back rank
  for (let col = 0; col < COLS; col++) {
    board[0][col] = { type: backRank[col], color: 'black' };
  }

  // Row 2: Black cannons
  board[2][1] = { type: 'cannon', color: 'black' };
  board[2][7] = { type: 'cannon', color: 'black' };

  // Row 3: Black soldiers
  for (let col = 0; col < COLS; col += 2) {
    board[3][col] = { type: 'soldier', color: 'black' };
  }

  // Row 6: Red soldiers
  for (let col = 0; col < COLS; col += 2) {
    board[6][col] = { type: 'soldier', color: 'red' };
  }

  // Row 7: Red cannons
  board[7][1] = { type: 'cannon', color: 'red' };
  board[7][7] = { type: 'cannon', color: 'red' };

  // Row 9: Red back rank
  for (let col = 0; col < COLS; col++) {
    board[9][col] = { type: backRank[col], color: 'red' };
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