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
  checkedGeneralPos: Position | null;
  isCheckmate: boolean;
  isStalemate: boolean;
  gameOver: boolean;
  winner: Color | null;
}

export const ROWS: number = 10;
export const COLS: number = 9;

export const RED_PALACE: { rowMin: number; rowMax: number; colMin: number; colMax: number } = {
  rowMin: 7,
  rowMax: 9,
  colMin: 3,
  colMax: 5,
};

export const BLACK_PALACE: { rowMin: number; rowMax: number; colMin: number; colMax: number } = {
  rowMin: 0,
  rowMax: 2,
  colMin: 3,
  colMax: 5,
};

export const RED_SIDE_ROWS: { min: number; max: number } = { min: 5, max: 9 };

export const BLACK_SIDE_ROWS: { min: number; max: number } = { min: 0, max: 4 };

export function createInitialBoard(): Board {
  const board: Board = Array.from({ length: 10 }, () => Array(9).fill(null));

  const blackBackRank: PieceType[] = ['chariot', 'horse', 'elephant', 'advisor', 'general', 'advisor', 'elephant', 'horse', 'chariot'];
  for (let col = 0; col < 9; col++) {
    board[0][col] = { type: blackBackRank[col], color: 'black' };
  }

  board[2][1] = { type: 'cannon', color: 'black' };
  board[2][7] = { type: 'cannon', color: 'black' };

  for (let col = 0; col < 9; col += 2) {
    board[3][col] = { type: 'soldier', color: 'black' };
  }

  for (let col = 0; col < 9; col += 2) {
    board[6][col] = { type: 'soldier', color: 'red' };
  }

  board[7][1] = { type: 'cannon', color: 'red' };
  board[7][7] = { type: 'cannon', color: 'red' };

  const redBackRank: PieceType[] = ['chariot', 'horse', 'elephant', 'advisor', 'general', 'advisor', 'elephant', 'horse', 'chariot'];
  for (let col = 0; col < 9; col++) {
    board[9][col] = { type: redBackRank[col], color: 'red' };
  }

  return board;
}

export function createInitialState(): GameState {
  return {
    board: createInitialBoard(),
    activeColor: 'red',
    isCheck: false,
    checkedGeneralPos: null,
    isCheckmate: false,
    isStalemate: false,
    gameOver: false,
    winner: null,
  };
}