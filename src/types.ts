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

export type Board = (Piece | null)[][];

export interface Move {
  from: Position;
  to: Position;
}

export interface GameState {
  board: Board;
  activeColor: Color;
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  isDraw: boolean;
  gameOver: boolean;
  winner: Color | null;
}

export const PALACE_ROWS: { red: number[]; black: number[] } = {
  red: [7, 8, 9],
  black: [0, 1, 2],
};

export const PALACE_COLS: number[] = [3, 4, 5];

export const RED_SIDE_ROWS: number[] = [5, 6, 7, 8, 9];

export const BLACK_SIDE_ROWS: number[] = [0, 1, 2, 3, 4];

export function isInBounds(row: number, col: number): boolean {
  return row >= 0 && row <= 9 && col >= 0 && col <= 8;
}

export function createInitialBoard(): Board {
  const board: Board = Array.from({ length: 10 }, () =>
    Array.from({ length: 9 }, () => null)
  );

  // Row 0 — black back rank
  const blackBackRank: PieceType[] = [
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
  for (let col = 0; col < 9; col++) {
    board[0][col] = { type: blackBackRank[col], color: 'black' };
  }

  // Row 2 — black cannons
  board[2][1] = { type: 'cannon', color: 'black' };
  board[2][7] = { type: 'cannon', color: 'black' };

  // Row 3 — black soldiers
  for (const col of [0, 2, 4, 6, 8]) {
    board[3][col] = { type: 'soldier', color: 'black' };
  }

  // Row 9 — red back rank
  const redBackRank: PieceType[] = [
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
  for (let col = 0; col < 9; col++) {
    board[9][col] = { type: redBackRank[col], color: 'red' };
  }

  // Row 7 — red cannons
  board[7][1] = { type: 'cannon', color: 'red' };
  board[7][7] = { type: 'cannon', color: 'red' };

  // Row 6 — red soldiers
  for (const col of [0, 2, 4, 6, 8]) {
    board[6][col] = { type: 'soldier', color: 'red' };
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
    isDraw: false,
    gameOver: false,
    winner: null,
  };
}

export function cloneBoard(board: Board): Board {
  return board.map((row) =>
    row.map((cell) => (cell === null ? null : { ...cell }))
  );
}