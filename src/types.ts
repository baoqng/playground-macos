// bloom-deps:

export type PieceType = 'general' | 'advisor' | 'elephant' | 'horse' | 'chariot' | 'cannon' | 'soldier';
export type Color = 'red' | 'black';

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
  winner: Color | null;
}

export const RED_PALACE: { rowMin: 7; rowMax: 9; colMin: 3; colMax: 5 } = {
  rowMin: 7,
  rowMax: 9,
  colMin: 3,
  colMax: 5,
};

export const BLACK_PALACE: { rowMin: 0; rowMax: 2; colMin: 3; colMax: 5 } = {
  rowMin: 0,
  rowMax: 2,
  colMin: 3,
  colMax: 5,
};

export const RED_SIDE_ROWS: { min: 5; max: 9 } = {
  min: 5,
  max: 9,
};

export const BLACK_SIDE_ROWS: { min: 0; max: 4 } = {
  min: 0,
  max: 4,
};

export function createInitialBoard(): Board {
  const board: Board = Array.from({ length: 10 }, () => Array(9).fill(null));

  // Row 0: black back rank
  const backRankTypes: PieceType[] = [
    'chariot', 'horse', 'elephant', 'advisor', 'general', 'advisor', 'elephant', 'horse', 'chariot',
  ];

  for (let col = 0; col < 9; col++) {
    board[0][col] = { type: backRankTypes[col], color: 'black' };
  }

  // Row 2: black cannons at cols 1 and 7
  board[2][1] = { type: 'cannon', color: 'black' };
  board[2][7] = { type: 'cannon', color: 'black' };

  // Row 3: black soldiers at cols 0, 2, 4, 6, 8
  for (const col of [0, 2, 4, 6, 8]) {
    board[3][col] = { type: 'soldier', color: 'black' };
  }

  // Rows 1, 4, 5 are all null (already initialized)

  // Row 6: red soldiers at cols 0, 2, 4, 6, 8
  for (const col of [0, 2, 4, 6, 8]) {
    board[6][col] = { type: 'soldier', color: 'red' };
  }

  // Row 7: red cannons at cols 1 and 7
  board[7][1] = { type: 'cannon', color: 'red' };
  board[7][7] = { type: 'cannon', color: 'red' };

  // Row 9: red back rank
  for (let col = 0; col < 9; col++) {
    board[9][col] = { type: backRankTypes[col], color: 'red' };
  }

  return board;
}

export function createInitialGameState(): GameState {
  return {
    board: createInitialBoard(),
    activeColor: 'red',
    isCheck: false,
    isCheckmate: false,
    isStalemate: false,
    winner: null,
  };
}